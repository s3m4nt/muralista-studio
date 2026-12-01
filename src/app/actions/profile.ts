'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// Only the three columns granted to `authenticated` in migration 0002.
// is_caretaker is deliberately absent: nobody promotes themselves.
export async function updateProfile(input: {
  fullName: string;
  avatarColor: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!input.fullName.trim()) return { ok: false, error: 'Name cannot be empty.' };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Not signed in.' };

  const { error } = await supabase
    .from('profiles')
    .update({ full_name: input.fullName.trim(), avatar_color: input.avatarColor })
    .eq('id', user.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath('/', 'layout');
  return { ok: true };
}
