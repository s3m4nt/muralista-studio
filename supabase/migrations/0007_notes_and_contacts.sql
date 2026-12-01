-- Notes on a project, and contacts as their own table.
--
-- Contacts are not fields on a project: a district contact serves every
-- project in that district, and duplicating them per project guarantees
-- they go stale. A contact is scoped by whichever parent is set.
--   project_id set .......... this project only
--   school_id set ........... that school, across its projects
--   neither ................. the organization or district

alter table projects add column if not exists notes text;

create table if not exists contacts (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations on delete cascade,
  school_id   uuid references schools   on delete cascade,
  project_id  uuid references projects  on delete cascade,
  name        text not null,
  role        text,
  email       text,
  phone       text,
  notes       text,
  visibility  visibility_tier not null default 'internal',
  created_by  uuid references profiles,
  created_at  timestamptz not null default now(),
  updated_by  uuid references profiles,
  updated_at  timestamptz not null default now(),
  version     int not null default 1
);

create index if not exists contacts_scope_idx on contacts (org_id, school_id, project_id);

-- Same four policies, same trigger, same grants as every other table.
alter table contacts enable row level security;

drop policy if exists contacts_select on contacts;
drop policy if exists contacts_insert on contacts;
drop policy if exists contacts_update on contacts;
drop policy if exists contacts_delete on contacts;

create policy contacts_select on contacts
  for select using (app.can_read(visibility));
create policy contacts_insert on contacts
  for insert with check (app.can_write(visibility));
create policy contacts_update on contacts
  for update using (app.can_write(visibility)) with check (app.can_write(visibility));
create policy contacts_delete on contacts
  for delete using (app.is_caretaker());

drop trigger if exists contacts_touch on contacts;
create trigger contacts_touch
  before insert or update on contacts
  for each row execute function app.touch_and_snapshot();

grant select on contacts to authenticated;
grant insert, update, delete on contacts to authenticated;

-- The team, from the project introduction. School and district contacts are
-- not in the notebook yet, so they are not invented here.
insert into contacts (org_id, project_id, name, role)
select p.org_id, p.id, c.name, c.role
from projects p,
(values
  ('Tim Manos', 'Project coordinator'),
  ('Dana Cohn', 'Artist'),
  ('L.HUNT',    'Artist'),
  ('Brian Young', 'Project assistance')
) as c(name, role)
where p.slug = 'bradshaw-mountain-middle-school'
  and not exists (select 1 from contacts x where x.project_id = p.id);
