-- Lets the invite action and scripts/invite-link.mjs mark a new account as a
-- caretaker.
--
-- is_caretaker lives on profiles, and both callers set it through the secret
-- key. That key bypasses Row Level Security but not table grants, and 0002
-- granted profiles to anon and authenticated only. With automatic API access
-- off on this project, service_role therefore had no privileges on the table
-- and every promotion failed with "permission denied for table profiles".
--
-- Scoped to profiles. Nothing else in the app uses the secret key to touch a
-- table.

grant select, update on public.profiles to service_role;
