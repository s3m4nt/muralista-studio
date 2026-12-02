'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

type Result = { ok: true; message: string } | { ok: false; error: string };

export async function inviteUser(input: {
  email: string;
  fullName: string;
  caretaker: boolean;
  origin: string;
}): Promise<Result> {
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();

  if (!email) return { ok: false, error: 'An email address is required.' };
  if (!fullName) return { ok: false, error: 'A name is required.' };

  // Who is asking. This runs with the caller's own session and RLS, so it
  // cannot be spoofed by the browser.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Sign in first.' };

  const { data: me } = await supabase
    .from('profiles')
    .select('is_caretaker')
    .eq('id', user.id)
    .maybeSingle();

  // Inviting someone is handing out access to restricted material, so it is
  // held to the same bar as reading it.
  if (!me?.is_caretaker)
    return { ok: false, error: 'Only caretakers can invite people.' };

  let admin;
  try {
    admin = createAdminClient();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Admin client unavailable.' };
  }

  const { data: invited, error } = await admin.auth.admin.inviteUserByEmail(email, {
    // The profile trigger from 0004 reads full_name out of this, so the
    // invited person arrives with a name already on their record.
    data: { full_name: fullName, is_caretaker: input.caretaker },
    redirectTo: `${input.origin}/auth/confirm?next=/account?welcome=1`,
  });

  if (error) {
    return {
      ok: false,
      error: /already registered|already been registered/i.test(error.message)
        ? 'That address already has an account.'
        : error.message,
    };
  }

  // is_caretaker lives on the profile, not on the auth user. The profile is
  // created by the trigger from 0004 the moment the invite is issued, and the
  // invite response carries the id, so there is no guessing by name.
  if (input.caretaker && invited?.user?.id) {
    const { error: promoteError } = await admin
      .from('profiles')
      .update({ is_caretaker: true })
      .eq('id', invited.user.id);

    if (promoteError)
      return {
        ok: true,
        message: `Invitation sent to ${email}, but caretaker access could not be granted: ${promoteError.message}`,
      };
  }

  revalidatePath('/account');
  return { ok: true, message: `Invitation sent to ${email}.` };
}
