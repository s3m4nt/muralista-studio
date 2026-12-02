'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

type Result = { ok: true } | { ok: false; error: string };

export async function submitInquiry(input: {
  name: string;
  email: string;
  org?: string;
  message: string;
  /** Honeypot. A real person never fills this in; a bot fills in everything. */
  website?: string;
}): Promise<Result> {
  // Accept and discard rather than refuse, so a bot gets no signal about
  // what gave it away.
  if (input.website?.trim()) return { ok: true };

  const name = input.name.trim().slice(0, 200);
  const email = input.email.trim().slice(0, 320);
  const org = input.org?.trim().slice(0, 200) || null;
  const message = input.message.trim().slice(0, 5000);

  if (!name) return { ok: false, error: 'Please add your name.' };
  if (!email.includes('@')) return { ok: false, error: 'That email address does not look right.' };
  if (!message) return { ok: false, error: 'Please add a message.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('inquiries')
    .insert({ name, email, org, message });

  if (error) return { ok: false, error: error.message };

  revalidatePath('/inquiries');
  return { ok: true };
}

export async function setInquiryHandled(input: {
  id: string;
  handled: boolean;
}): Promise<Result> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Sign in first.' };

  const { error } = await supabase
    .from('inquiries')
    .update({
      handled: input.handled,
      handled_by: input.handled ? user.id : null,
      handled_at: input.handled ? new Date().toISOString() : null,
    })
    .eq('id', input.id);

  if (error) return { ok: false, error: error.message };
  revalidatePath('/inquiries');
  return { ok: true };
}
