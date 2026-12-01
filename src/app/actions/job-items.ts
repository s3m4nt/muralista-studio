'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

type Result = { ok: true } | { ok: false; error: string };

export type ItemKind = 'material' | 'equipment_rental' | 'service';

export async function addJobItem(input: {
  orgId: string;
  projectId: string;
  kind: ItemKind;
  description: string;
  path: string;
}): Promise<Result> {
  if (!input.description.trim())
    return { ok: false, error: 'A description is required.' };

  const supabase = await createClient();
  const { error } = await supabase.from('job_items').insert({
    org_id: input.orgId,
    project_id: input.projectId,
    kind: input.kind,
    description: input.description.trim(),
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath(input.path);
  return { ok: true };
}

// Caretakers only, enforced by the policy in 0008. A non caretaker gets no
// rows affected rather than an error, so say so plainly.
export async function removeJobItem(input: {
  id: string;
  path: string;
}): Promise<Result> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('job_items')
    .delete()
    .eq('id', input.id)
    .select('id');

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0)
    return { ok: false, error: 'Only caretakers can remove a line.' };

  revalidatePath(input.path);
  return { ok: true };
}
