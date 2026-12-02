'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { EDITABLE, type EditableTable } from '@/lib/editable';

type Table = EditableTable;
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
