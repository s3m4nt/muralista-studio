-- MuralWorks security layer
--
-- Design rule: few policies, all the same shape. Every content table gets
-- the identical four policies generated from one loop, so no table can be
-- forgotten. Readability here matters more than cleverness, because a
-- mistake in this file fails silently.

-- ------------------------------------------------- uniform audit columns

-- Some tables from 0001 were missing these. Make every content table the
-- same shape so one policy pattern covers all of them.

alter table organizations
  add column if not exists visibility  visibility_tier not null default 'internal',
  add column if not exists created_by  uuid references profiles,
  add column if not exists created_at  timestamptz not null default now(),
  add column if not exists updated_by  uuid references profiles,
  add column if not exists updated_at  timestamptz not null default now(),
  add column if not exists version     int not null default 1;

alter table initiatives
  add column if not exists created_by  uuid references profiles,
  add column if not exists created_at  timestamptz not null default now(),
  add column if not exists updated_by  uuid references profiles,
  add column if not exists updated_at  timestamptz not null default now(),
  add column if not exists version     int not null default 1;

alter table schools
  add column if not exists created_by  uuid references profiles,
  add column if not exists created_at  timestamptz not null default now(),
  add column if not exists updated_by  uuid references profiles,
  add column if not exists updated_at  timestamptz not null default now(),
  add column if not exists version     int not null default 1;

alter table wall_surfaces
  add column if not exists visibility  visibility_tier not null default 'internal';

-- ------------------------------------------------------ helper functions

-- These live in their own schema, never exposed to the API, and run as
-- SECURITY DEFINER so they can read profiles without tripping the RLS
-- policy on profiles and recursing forever.

create schema if not exists app;
revoke all on schema app from anon, authenticated;
grant usage on schema app to anon, authenticated;

create or replace function app.is_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid());
$$;

create or replace function app.is_caretaker()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_caretaker
  );
$$;

comment on function app.is_caretaker is
  'The four notebook caretakers. Gates restricted records only, not ordinary editing.';

-- Can the current user SEE a row at this visibility?
create or replace function app.can_read(v visibility_tier)
returns boolean
language sql
stable
as $$
  select case v
    when 'public'     then true
    when 'internal'   then app.is_member()
    when 'restricted' then app.is_caretaker()
  end;
$$;

-- Can the current user CHANGE a row at this visibility?
-- All four participants are equal. The only gate is restricted content.
create or replace function app.can_write(v visibility_tier)
returns boolean
language sql
stable
as $$
  select case
    when not app.is_member() then false
    when v = 'restricted'    then app.is_caretaker()
    else true
  end;
$$;

-- --------------------------------------------- attribution and snapshots

-- Runs at the database level so a change cannot bypass the audit trail,
-- whichever route it arrives by.

create or replace function app.touch_and_snapshot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if TG_OP = 'INSERT' then
    NEW.created_by := coalesce(NEW.created_by, auth.uid());
    NEW.created_at := now();
    NEW.updated_by := NEW.created_by;
    NEW.updated_at := NEW.created_at;
    NEW.version    := 1;
    return NEW;
  end if;

  -- Optimistic locking. The client sends the version it last read; if the
  -- row has moved on since, refuse rather than silently overwrite.
  if NEW.version is distinct from OLD.version then
    raise exception
      'This record was changed by someone else. Reload and try again.'
      using errcode = '40001';
  end if;

  insert into public.record_snapshots (org_id, table_name, record_id, payload, changed_by)
  values (OLD.org_id, TG_TABLE_NAME, OLD.id, to_jsonb(OLD), auth.uid());

  NEW.version    := OLD.version + 1;
  NEW.updated_at := now();
  NEW.updated_by := auth.uid();
  return NEW;
end $$;

-- ------------------------------------- apply policies to every content table

do $$
declare
  t text;
  content_tables text[] := array[
    'organizations', 'initiatives', 'schools', 'projects',
    'wall_surfaces', 'satellite_artworks', 'programs',
    'decision_log', 'status_updates', 'documents'
  ];
begin
  foreach t in array content_tables loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert', t);
    execute format('drop policy if exists %I on public.%I', t || '_update', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete', t);

    execute format(
      'create policy %I on public.%I for select using (app.can_read(visibility))',
      t || '_select', t);

    execute format(
      'create policy %I on public.%I for insert with check (app.can_write(visibility))',
      t || '_insert', t);

    execute format(
      'create policy %I on public.%I for update using (app.can_write(visibility)) with check (app.can_write(visibility))',
      t || '_update', t);

    -- Deletion is caretakers only. Everyone else edits; nobody else destroys.
    execute format(
      'create policy %I on public.%I for delete using (app.is_caretaker())',
      t || '_delete', t);

    execute format(
      'create trigger %I before insert or update on public.%I
         for each row execute function app.touch_and_snapshot()',
      t || '_touch', t);

    -- Auto-grant is off on this project, so every table is opened by hand.
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- ------------------------------------------------ tables with their own rules

-- profiles: everyone signed in can see who everyone is. You may only edit
-- yourself, and nobody can grant themselves caretaker through the API.
alter table profiles enable row level security;

create policy profiles_select on profiles
  for select using (app.is_member());

create policy profiles_update on profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

grant select on profiles to authenticated;
grant update (full_name, display_name, avatar_color) on profiles to authenticated;

-- project_schools: a join table, inherits its meaning from the project.
alter table project_schools enable row level security;

create policy project_schools_select on project_schools
  for select using (
    exists (select 1 from projects p
            where p.id = project_id and app.can_read(p.visibility))
  );

create policy project_schools_write on project_schools
  for all using (app.is_member()) with check (app.is_member());

grant select on project_schools to anon, authenticated;
grant insert, update, delete on project_schools to authenticated;

-- record_snapshots: readable history, but append-only and only ever
-- written by the trigger. No API write path at all, deliberately.
alter table record_snapshots enable row level security;

create policy record_snapshots_select on record_snapshots
  for select using (app.is_member());

grant select on record_snapshots to authenticated;

-- ------------------------------------------------------------------ schema

grant usage on schema public to anon, authenticated;
