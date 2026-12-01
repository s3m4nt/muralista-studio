-- Fix: "record \"old\" has no field \"org_id\"" on any edit to a wall surface
-- or a satellite artwork.
--
-- app.touch_and_snapshot() stamps every snapshot with OLD.org_id. The loop in
-- 0002 attaches that trigger to ten tables, but three of them have no org_id
-- column: wall_surfaces, satellite_artworks and organizations. The INSERT
-- branch never touches org_id, so the seed in 0003 succeeded and the gap
-- stayed hidden until the first edit.
--
-- Nothing was written without an audit trail. The edit was refused outright,
-- which is the safe direction for this to fail in.
--
-- Order matters here. The function is replaced FIRST: once the column exists
-- but is still null, the backfill UPDATE would fire the old trigger and die
-- on record_snapshots.org_id being not null.

-- ----------------------------------------------------- 1. the trigger first

-- Reading org_id out of the jsonb payload means the function no longer
-- assumes the column is there. Three ways to resolve it, in order: the row's
-- own org_id, the org of its parent project, or, for organizations, its own
-- id. A table with none of those fails with a sentence that says what is
-- wrong rather than a plpgsql internal.

create or replace function app.touch_and_snapshot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  snap jsonb;
  org  uuid;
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

  snap := to_jsonb(OLD);
  org  := nullif(snap->>'org_id', '')::uuid;

  if org is null and (snap ? 'project_id') then
    select p.org_id into org
      from public.projects p
     where p.id = nullif(snap->>'project_id', '')::uuid;
  end if;

  if org is null and TG_TABLE_NAME = 'organizations' then
    org := nullif(snap->>'id', '')::uuid;
  end if;

  if org is null then
    raise exception
      'Table %.% cannot be audited: no org_id could be resolved.',
      TG_TABLE_SCHEMA, TG_TABLE_NAME
      using errcode = '23502';
  end if;

  insert into public.record_snapshots (org_id, table_name, record_id, payload, changed_by)
  values (org, TG_TABLE_NAME, OLD.id, snap, auth.uid());

  NEW.version    := OLD.version + 1;
  NEW.updated_at := now();
  NEW.updated_by := auth.uid();
  return NEW;
end $$;

-- ------------------------------------------------------- 2. the columns

alter table wall_surfaces
  add column if not exists org_id uuid references organizations on delete cascade;

alter table satellite_artworks
  add column if not exists org_id uuid references organizations on delete cascade;

-- Backfilling a column the schema should always have had is a migration, not
-- an edit by a person. Triggers off, so it does not land in the audit trail
-- as a change nobody made or bump every row's version under an open page.
alter table wall_surfaces      disable trigger user;
alter table satellite_artworks disable trigger user;

update wall_surfaces w
   set org_id = p.org_id
  from projects p
 where p.id = w.project_id and w.org_id is null;

update satellite_artworks s
   set org_id = p.org_id
  from projects p
 where p.id = s.project_id and s.org_id is null;

alter table wall_surfaces      enable trigger user;
alter table satellite_artworks enable trigger user;

alter table wall_surfaces      alter column org_id set not null;
alter table satellite_artworks alter column org_id set not null;

create index if not exists wall_surfaces_org_idx      on wall_surfaces (org_id);
create index if not exists satellite_artworks_org_idx on satellite_artworks (org_id);

-- ------------------------------------------- 3. keep it true for new rows

-- Named with a leading "a_" because Postgres fires triggers in name order
-- and this has to run before the table's own _touch trigger.
create or replace function app.fill_org_from_project()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if NEW.org_id is null and NEW.project_id is not null then
    select p.org_id into NEW.org_id from public.projects p where p.id = NEW.project_id;
  end if;
  return NEW;
end $$;

drop trigger if exists a_fill_org on wall_surfaces;
create trigger a_fill_org before insert on wall_surfaces
  for each row execute function app.fill_org_from_project();

drop trigger if exists a_fill_org on satellite_artworks;
create trigger a_fill_org before insert on satellite_artworks
  for each row execute function app.fill_org_from_project();

-- Verify: both counts should be 0.
select
  (select count(*) from wall_surfaces      where org_id is null) as surfaces_missing_org,
  (select count(*) from satellite_artworks where org_id is null) as satellites_missing_org;
