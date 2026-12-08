import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { connection } from 'next/server';

// Server-side client, carrying the signed-in user's session.
//
// This always uses the publishable key, never a secret key. A secret key
// bypasses Row Level Security entirely, which would silently void every
// policy in migration 0002. If you ever find yourself reaching for one
// here, the answer is a policy, not a key.
//
// supabase-js reads the clock to check whether the access token has expired.
// Cache Components refuses a clock read in anything it tries to prerender, so
// connection() marks every caller as request-time before any of that runs.
export async function createClient() {
  await connection();
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component, which cannot set cookies.
            // Safe to ignore when middleware is refreshing the session.
          }
        },
      },
    },
  );
}
