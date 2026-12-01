'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// Row Level Security guards ROWS, not columns. Without this allowlist a
// crafted request could set profiles.is_caretaker, or flip a row's
// visibility from restricted to public.
//
// Deliberately absent everywhere: visibility, is_caretaker, org_id, every
// id and foreign key, and every audit column. Those change through
// considered controls, never by clicking a bit of text.
const EDITABLE = {
  projects: [
    'name', 'description', 'location', 'notes',
    'photo_path', 'photo_alt', 'photo_credit',
  ],
  wall_surfaces: [
    'label', 'surface_type', 'condition_notes', 'prep_notes',
    'width_low_ft', 'width_high_ft', 'height_low_ft', 'height_high_ft',
    'area_sq_ft', 'is_field_verified',
  ],
  satellite_artworks: [
    'title', 'campus_location', 'corresponds_to', 'clue_notes', 'sequence_no',
  ],
  status_updates: [
    'updated_on', 'recent_progress', 'next_actions',
    'pending_decisions', 'upcoming_milestones',
  ],
  decision_log: [
    'meeting_name', 'met_on', 'location', 'participants',
    'decision', 'status', 'next_step', 'due_target', 'due_actual', 'due_confirmed',
  ],
  programs: ['name', 'kind', 'description'],
  schools: ['name', 'directory_no'],
  puzzle_keys: ['puzzle_answer', 'wheel_position', 'extract_output'],
  contacts: ['name', 'role', 'email', 'phone', 'notes'],
  job_items: [
    'description', 'supplier', 'quantity', 'unit', 'unit_cost',
    'rental_start', 'rental_end', 'is_cost_confirmed', 'is_ordered',
    'notes', 'sort_order',
  ],
} as const;

type Table = keyof typeof EDITABLE;
export type Cast = 'text' | 'number' | 'boolean' | 'date';

export type UpdateResult =
  | { ok: true; version: number; at: string }
  | { ok: false; error: string };

function coerce(value: string | null, cast: Cast) {
  if (value === null || value === '') return null;
  if (cast === 'number') {
    const n = Number(value);
    if (Number.isNaN(n)) throw new Error('Enter a number.');
    return n;
  }
  if (cast === 'boolean') return value === 'true';
  return value;
}

export async function updateField(input: {
  table: string;
  id: string;
  column: string;
  value: string | null;
  version: number;
  cast?: Cast;
  path?: string;
}): Promise<UpdateResult> {
  const { table, id, column, value, version, cast = 'text', path } = input;

  const allowed = EDITABLE[table as Table] as readonly string[] | undefined;
  if (!allowed) return { ok: false, error: `Table "${table}" is not editable.` };
  if (!allowed.includes(column))
    return { ok: false, error: `Column "${column}" is not editable.` };

  let payload: unknown;
  try {
    payload = coerce(value, cast);
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }

  const supabase = await createClient();

  // Sending the version we read arms the optimistic lock: the database
  // trigger refuses if someone else has saved in the meantime.
  const { data, error } = await supabase
    .from(table)
    .update({ [column]: payload, version })
    .eq('id', id)
    .select('version, updated_at')
    .maybeSingle();

  if (error) {
    if (error.code === '40001' || error.message.includes('changed by someone else')) {
      return {
        ok: false,
        error: 'Someone else changed this while you were editing. Reload to see their version.',
      };
    }
    return { ok: false, error: error.message };
  }
  if (!data) {
    return { ok: false, error: 'No permission to change this, or it no longer exists.' };
  }

  revalidatePath(path ?? '/dashboard');
  return { ok: true, version: data.version, at: data.updated_at };
}
