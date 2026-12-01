-- Materials and equipment rentals, per job.
--
-- One table rather than two. A gallon of primer and a week of scaffolding are
-- the same shape: a description, a supplier, a quantity at a unit cost. The
-- kind column separates them for display and totals; rentals additionally
-- carry the dates they are on hire for, which is the thing that costs money
-- when a schedule slips.
--
-- Costs follow the team's own filing rule: an estimate must never render as a
-- fact, so every line carries is_cost_confirmed and the UI says which it is.

do $$ begin
  create type item_kind as enum ('material', 'equipment_rental', 'service');
exception when duplicate_object then null; end $$;

create table if not exists job_items (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations on delete cascade,
  project_id    uuid not null references projects on delete cascade,

  kind          item_kind not null default 'material',
  description   text not null,
  supplier      text,

  quantity      numeric(12,2),
  unit          text,                       -- gallon, sheet, day, week
  unit_cost     numeric(12,2),
  line_total    numeric(12,2) generated always as
                  (round(coalesce(quantity, 0) * coalesce(unit_cost, 0), 2)) stored,

  -- Rentals only. Null on a material.
  rental_start  date,
  rental_end    date,

  is_cost_confirmed boolean not null default false,
  is_ordered        boolean not null default false,
  notes         text,
  sort_order    int,

  visibility    visibility_tier not null default 'internal',
  created_by    uuid references profiles,
  created_at    timestamptz not null default now(),
  updated_by    uuid references profiles,
  updated_at    timestamptz not null default now(),
  version       int not null default 1,

  constraint job_items_rental_window
    check (rental_end is null or rental_start is null or rental_end >= rental_start)
);

create index if not exists job_items_project_idx
  on job_items (project_id, kind, sort_order);

alter table job_items enable row level security;

drop policy if exists job_items_select on job_items;
drop policy if exists job_items_insert on job_items;
drop policy if exists job_items_update on job_items;
drop policy if exists job_items_delete on job_items;

create policy job_items_select on job_items
  for select using (app.can_read(visibility));
create policy job_items_insert on job_items
  for insert with check (app.can_write(visibility));
create policy job_items_update on job_items
  for update using (app.can_write(visibility)) with check (app.can_write(visibility));
create policy job_items_delete on job_items
  for delete using (app.is_caretaker());

drop trigger if exists job_items_touch on job_items;
create trigger job_items_touch
  before insert or update on job_items
  for each row execute function app.touch_and_snapshot();

grant select on job_items to authenticated;
grant insert, update, delete on job_items to authenticated;

-- No seed. Nothing in the notebook specifies materials or a rental, and an
-- invented quantity would be indistinguishable from a real one.
