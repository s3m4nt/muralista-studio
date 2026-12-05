// Generates a working sign-in link for someone without sending any email.
// Useful because Supabase's built-in mail is two per hour and lands in spam
// on Hotmail and Yahoo, and because the invite email template has to be
// customised before its own links work at all.
//
//   node --env-file=.env.local scripts/invite-link.mjs <email> "<Full Name>" [caretaker] [origin]
//
//   node --env-file=.env.local scripts/invite-link.mjs dana@x.com "Dana Cohn" caretaker
//
// Creates the account if it does not exist, carrying the name and caretaker
// flag the same way the in-app invite form does. For an address that already
// exists it issues a magic link instead, which signs them in just the same.
// Links expire, so send them promptly.

import { createClient } from '@supabase/supabase-js';

const email = process.argv[2];
const fullName = process.argv[3];
const caretaker = process.argv.includes('caretaker');
const origin = process.argv.find((a) => a.startsWith('http')) ?? 'https://muralista.vercel.app';

if (!email || !fullName) {
  console.error('Usage: node --env-file=.env.local scripts/invite-link.mjs <email> "<Full Name>" [caretaker] [origin]');
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set. Did you pass --env-file=.env.local?');
  process.exit(1);
}

const admin = createClient(url, secret, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Same redirectTo the real invite action uses, so this tests the real chain
// rather than a simplified version of it.
const redirectTo = `${origin}/auth/confirm?next=/account?welcome=1`;

// type 'invite' only works for an address that does not exist yet. Once the
// test user is created, fall back to a magic link: it exercises the same
// /auth/confirm path with the same token-hash shape, so it answers the same
// question and the script stays re-runnable.
async function link(type) {
  return admin.auth.admin.generateLink({
    type,
    email,
    options: {
      redirectTo,
      // The profile trigger from 0004 reads full_name out of this, same as
      // the in-app invite form does.
      ...(type === 'invite' ? { data: { full_name: fullName, is_caretaker: caretaker } } : {}),
    },
  });
}

let kind = 'invite';
let { data, error } = await link('invite');

if (error && /already been registered/i.test(error.message)) {
  kind = 'magiclink';
  ({ data, error } = await link('magiclink'));
}

if (error) {
  console.error('Failed:', error.message);
  process.exit(1);
}

// is_caretaker lives on the profile, not on the auth user, so set it directly
// for a new account the same way the invite action does.
if (kind === 'invite' && caretaker && data.user?.id) {
  const { error: promote } = await admin
    .from('profiles')
    .update({ is_caretaker: true })
    .eq('id', data.user.id);
  if (promote) console.error('Warning: could not set caretaker:', promote.message);
}

const action = data.properties?.action_link;
const hash = data.properties?.hashed_token;
const next = encodeURIComponent('/account?welcome=1');

console.log('\n' + fullName, '<' + email + '>');
console.log(kind === 'invite' ? 'New account created' : 'Account already existed, magic link instead');
if (kind === 'invite') console.log('Caretaker:', caretaker ? 'yes' : 'no');

console.log('\nSend them this link:\n');
console.log(' ', `${origin}/auth/confirm?token_hash=${hash}&type=${kind}&next=${next}`);
console.log('\nIt signs them in and drops them on their account page to set a');
console.log('password. It expires, so send it today.\n');
