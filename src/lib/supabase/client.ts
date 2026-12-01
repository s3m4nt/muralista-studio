import { createBrowserClient } from '@supabase/ssr';

// Browser-side client. Uses the publishable key, which is safe to ship
// because Row Level Security is what actually guards the data.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
