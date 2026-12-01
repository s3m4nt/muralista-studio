import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

// Renamed from `middleware` in Next 16. Always runs on the Node.js runtime,
// so no `runtime` key in the config below.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
