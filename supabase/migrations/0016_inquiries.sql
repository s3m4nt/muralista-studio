-- Messages from the public contact form.
--
-- The form used to hand the message to the visitor's mail client with a
-- mailto: link, which silently does nothing for anyone without a desktop
-- mail app configured. A webmail user just sees the button do nothing.
--
-- This is the only table an anonymous visitor can write to, so it is
-- deliberately plain: no org_id, no visibility, no version, no snapshot
-- trigger. Nothing here is a content record, and giving anon a row in the
-- audit machinery would be a worse idea than the thing it replaces.

create table if not exists inquiries (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  email        text not null,
  org          text,
  message      text not null,
  handled      boolean not null default false,
  handled_by   uuid references profiles,
  handled_at   timestamptz,
  created_at   timestamptz not null default now(),

  -- Caps at the database, not just in the form. A client-side limit is a
  -- courtesy; this is the actual constraint.
  constraint inquiries_sane check (
    length(name) between 1 and 200 and
    length(email) between 3 and 320 and
    length(coalesce(org, '')) <= 200 and
    length(message) between 1 and 5000
  )
);

create index if not exists inquiries_unhandled_idx
  on inquiries (handled, created_at desc);

alter table inquiries enable row level security;

drop policy if exists inquiries_insert on inquiries;
drop policy if exists inquiries_select on inquiries;
drop policy if exists inquiries_update on inquiries;
drop policy if exists inquiries_delete on inquiries;

-- Anyone may leave one. Nobody anonymous may read one back: without this
-- split the form would be a public mailbox anyone could empty.
create policy inquiries_insert on inquiries
  for insert to anon, authenticated with check (true);

create policy inquiries_select on inquiries
  for select to authenticated using (app.is_member());

create policy inquiries_update on inquiries
  for update to authenticated using (app.is_member()) with check (app.is_member());

create policy inquiries_delete on inquiries
  for delete to authenticated using (app.is_caretaker());

grant insert on inquiries to anon, authenticated;
grant select, update on inquiries to authenticated;
grant delete on inquiries to authenticated;
