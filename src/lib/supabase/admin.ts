import { createClient } from '@supabase/supabase-js';

// The Supabase secret key. It bypasses Row Level Security completely, so it
// never reaches the browser and is never used for ordinary reads or writes:
// this module exists for one job, creating invitations, and the caller must
// prove the person asking is a caretaker before it is touched.
//
// Three guards, because one is not enough for a key like this:
//   1. no NEXT_PUBLIC_ prefix, so Next will not inline it into client code
//   2. the runtime check below, in case this is ever imported by mistake
//   3. the caretaker check in the action that calls it
export function createAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('The Supabase admin client must never run in a browser.');
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secret) {
    throw new Error(
      'SUPABASE_SECRET_KEY is not set. Add it to .env.local to send invitations.',
    );
  }

  return createClient(url, secret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
