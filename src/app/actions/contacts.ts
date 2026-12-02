'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

type Result = { ok: true } | { ok: false; error: string };

// Scope: a contact belongs to a project, a school, or the organization.
export async function addContact(input: {
  orgId: string;
  projectId?: string | null;
  schoolId?: string | null;
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  notes?: string;
  path: string;
}): Promise<Result> {
  if (!input.name.trim()) return { ok: false, error: 'A name is required.' };

  const supabase = await createClient();
  const { error } = await supabase.from('contacts').insert({
    org_id: input.orgId,
    project_id: input.projectId ?? null,
    school_id: input.schoolId ?? null,
    name: input.name.trim(),
    role: input.role?.trim() || null,
    email: input.email?.trim() || null,
    phone: input.phone?.trim() || null,
    notes: input.notes?.trim() || null,
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath(input.path);
  return { ok: true };
}

// Deleting is caretakers only, enforced by the policy in 0002. A non
// caretaker gets no rows affected rather than an error, so say so plainly.
export async function removeContact(input: {
  id: string;
  path: string;
}): Promise<Result> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('contacts')
    .delete()
    .eq('id', input.id)
    .select('id');

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0)
    return { ok: false, error: 'Only caretakers can remove a contact.' };

  revalidatePath(input.path);
  return { ok: true };
}
