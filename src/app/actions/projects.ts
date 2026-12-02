'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isStatus, type ProjectStatus } from '@/lib/status';
import { slugify } from '@/lib/slug';

// The route reads a project by slug alone, so a slug has to be unique across
// every client, not just within one. Two districts both running a "Lincoln
// Elementary Mural Project" is the obvious way this breaks.
async function uniqueSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  base: string,
): Promise<string> {
  const { data } = await supabase
    .from('projects')
    .select('slug')
    .like('slug', `${base}%`);

  const taken = new Set((data ?? []).map((p) => p.slug));
  if (!taken.has(base)) return base;

  for (let n = 2; n < 200; n++) {
    const candidate = `${base}-${n}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base}-${Date.now()}`;
}

// short_code is unique and not null. Derive it rather than ask: it is an
// internal handle, not something anyone needs to choose.
async function uniqueShortCode(
  supabase: Awaited<ReturnType<typeof createClient>>,
  name: string,
): Promise<string> {
  const base =
    slugify(name).replace(/-/g, '').slice(0, 12) || `c${Date.now().toString(36)}`;

  const { data } = await supabase.from('organizations').select('short_code');
  const taken = new Set((data ?? []).map((o) => o.short_code));
  if (!taken.has(base)) return base;

  for (let n = 2; n < 200; n++) {
    const candidate = `${base}${n}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base}${Date.now().toString(36)}`;
}

export async function createProject(input: {
  name: string;
  /** An existing client, or the empty string when creating one. */
  orgId: string;
  /** Set instead of orgId to create the client along with the job. */
  newClientName?: string;
  location?: string;
  status?: string;
}): Promise<{ ok: false; error: string }> {
  const name = input.name.trim();
  const newClient = input.newClientName?.trim() ?? '';

  if (!name) return { ok: false, error: 'A project name is required.' };
  if (!input.orgId && !newClient)
    return { ok: false, error: 'Choose a client, or name a new one.' };
  if (input.status && !isStatus(input.status))
    return { ok: false, error: 'Unknown status.' };

  const base = slugify(name);
  if (!base)
    return { ok: false, error: 'That name has no letters or numbers to build a link from.' };

  const supabase = await createClient();

  // A new client is created first; without it there is nothing to hang the
  // job on. If this fails, nothing else has happened yet.
  let orgId = input.orgId;
  if (!orgId) {
    const code = await uniqueShortCode(supabase, newClient);
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .insert({ name: newClient, short_code: code })
      .select('id')
      .single();

    if (orgError) return { ok: false, error: `Client: ${orgError.message}` };
    orgId = org.id;
  }

  const slug = await uniqueSlug(supabase, base);

  // One initiative per client so far. Attach it when there is exactly one,
  // and leave it unset rather than guess when there are several.
  const { data: initiatives } = await supabase
    .from('initiatives')
    .select('id')
    .eq('org_id', orgId);

  const { error } = await supabase.from('projects').insert({
    org_id: orgId,
    initiative_id: initiatives?.length === 1 ? initiatives[0].id : null,
    name,
    slug,
    location: input.location?.trim() || null,
    status: (input.status as ProjectStatus) ?? 'lead',
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath('/dashboard');
  // Straight into the new job rather than back to a list to hunt for it.
  redirect(`/projects/${slug}`);
}

// Status is an enum, not free text, so it is not in the EDITABLE allowlist
// and gets its own narrow action. The value is checked against the list
// before it goes anywhere near the database.
export async function setProjectStatus(input: {
  id: string;
  status: string;
  path: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isStatus(input.status)) return { ok: false, error: 'Unknown status.' };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('projects')
    .update({ status: input.status })
    .eq('id', input.id)
    .select('id');

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0)
    return { ok: false, error: 'That project could not be updated.' };

  revalidatePath(input.path);
  revalidatePath('/dashboard');
  return { ok: true };
}
