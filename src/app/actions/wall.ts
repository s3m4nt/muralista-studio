'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

type Result = { ok: true } | { ok: false; error: string };

// org_id is filled by the a_fill_org trigger from the parent project, so it
// is deliberately not passed from the client.
export async function addWallSurface(input: {
  projectId: string;
  label: string;
  path: string;
}): Promise<Result> {
  if (!input.label.trim()) return { ok: false, error: 'A surface needs a name.' };

  const supabase = await createClient();
  const { error } = await supabase.from('wall_surfaces').insert({
    project_id: input.projectId,
    label: input.label.trim(),
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath(input.path);
  return { ok: true };
}

export async function addSatellite(input: {
  projectId: string;
  title: string;
  sequenceNo: number | null;
  path: string;
}): Promise<Result> {
  if (!input.title.trim()) return { ok: false, error: 'An artwork needs a title.' };

  const supabase = await createClient();
  const { error } = await supabase.from('satellite_artworks').insert({
    project_id: input.projectId,
    title: input.title.trim(),
    sequence_no: input.sequenceNo,
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath(input.path);
  return { ok: true };
}

// Caretakers only, enforced by the policies in 0002.
async function remove(table: string, id: string, path: string, noun: string): Promise<Result> {
  const supabase = await createClient();
  const { data, error } = await supabase.from(table).delete().eq('id', id).select('id');

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0)
    return { ok: false, error: `Only caretakers can remove a ${noun}.` };

  revalidatePath(path);
  return { ok: true };
}

export async function removeWallSurface(input: { id: string; path: string }) {
  return remove('wall_surfaces', input.id, input.path, 'surface');
}

export async function removeSatellite(input: { id: string; path: string }) {
  return remove('satellite_artworks', input.id, input.path, 'satellite artwork');
}
