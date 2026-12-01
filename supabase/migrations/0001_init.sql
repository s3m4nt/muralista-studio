-- MuralWorks initial schema
-- Twelve tables. Every one is justified by data that exists today in the
-- Bradshaw Mountain notebook. Nothing speculative.

create extension if not exists pgcrypto;

create type visibility_tier as enum ('public', 'internal', 'restricted');
create type approval_state  as enum ('proposed', 'approved', 'declined');
create type decision_state  as enum ('proposed', 'pending', 'approved');
create type project_phase    as enum ('pilot', 'future', 'active', 'complete');

-- ---------------------------------------------------------------- people

create table profiles (
  id            uuid primary key references auth.users on delete cascade,
  full_name     text not null,
  display_name  text,
  avatar_color  text,
  is_caretaker  boolean not null default false,
  created_at    timestamptz not null default now()
);

comment on column profiles.is_caretaker is
  'Grants access to restricted records. The four notebook caretakers only.';

-- ------------------------------------------------------------ org + initiative

create table organizations (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  short_code      text not null unique,
  approval_status approval_state not null default 'proposed',
  created_at      timestamptz not null default now()
);

comment on column organizations.approval_status is
  'Drives public titling. While proposed, external copy must read "Proposed ... Initiative".';

create table initiatives (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references organizations on delete cascade,
  name            text not null,
  approval_status approval_state not null default 'proposed',
  visibility      visibility_tier not null default 'internal'
);

-- ---------------------------------------------------------------- schools

-- A school IDENTITY, which is not the same thing as a mural location.
-- Ten identities may occupy eight or nine physical sites.
create table schools (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references organizations on delete cascade,
  name           text not null,
  directory_no   int,
  puzzle_answer  text,
  wheel_position int,
  letter_indexes int[],
  extract_output text,
  visibility     visibility_tier not null default 'internal',
  unique (org_id, name)
);

comment on column schools.puzzle_answer is
  'NOT derivable from name. Middle and high school answers are disambiguated by hand.';
comment on column schools.wheel_position is
  'Order on the administration wheel. Does not match directory_no.';
comment on column schools.letter_indexes is
  'Restricted. Lives on the admin wheel only, never on a school worksheet.';

-- ---------------------------------------------------------------- projects

create table projects (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations on delete cascade,
  initiative_id uuid references initiatives on delete set null,
  name         text not null,
  phase        project_phase not null default 'future',
  location     text,
  description  text,
  visibility   visibility_tier not null default 'internal',
  created_by   uuid references profiles,
  created_at   timestamptz not null default now(),
  updated_by   uuid references profiles,
  updated_at   timestamptz not null default now(),
  version      int not null default 1
);

-- A site may carry more than one school identity.
create table project_schools (
  project_id uuid not null references projects on delete cascade,
  school_id  uuid not null references schools  on delete cascade,
  primary key (project_id, school_id)
);

-- ------------------------------------------------------------ wall surfaces

-- The Bradshaw "wall" is three surfaces: a main face and two angled returns.
create table wall_surfaces (
  id               uuid primary key default gen_random_uuid(),
  project_id       uuid not null references projects on delete cascade,
  label            text not null,
  width_low_ft     numeric(6,2),
  width_high_ft    numeric(6,2),
  height_low_ft    numeric(6,2),
  height_high_ft   numeric(6,2),
  area_sq_ft       numeric(8,2),
  surface_type     text,
  condition_notes  text,
  prep_notes       text,
  is_field_verified boolean not null default false,
  verified_by      uuid references profiles,
  verified_at      timestamptz,
  created_by       uuid references profiles,
  created_at       timestamptz not null default now(),
  updated_by       uuid references profiles,
  updated_at       timestamptz not null default now(),
  version          int not null default 1
);

comment on table wall_surfaces is
  'Ranges, not single values. The app must never render an estimate as a measurement.';

-- --------------------------------------------------------- satellite artworks

create table satellite_artworks (
  id                uuid primary key default gen_random_uuid(),
  project_id        uuid not null references projects on delete cascade,
  sequence_no       int,
  title             text,
  campus_location   text,
  corresponds_to    text,
  clue_notes        text,
  visibility        visibility_tier not null default 'internal',
  created_by        uuid references profiles,
  created_at        timestamptz not null default now(),
  updated_by        uuid references profiles,
  updated_at        timestamptz not null default now(),
  version           int not null default 1
);

-- ---------------------------------------------------------------- programs

-- Not school-scoped. Defined by the HUSD naming standard: fundraising,
-- district mystery, character collection, documentary, signature pattern.
create table programs (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations on delete cascade,
  initiative_id uuid references initiatives on delete set null,
  name          text not null,
  kind          text,
  description   text,
  visibility    visibility_tier not null default 'internal',
  created_by    uuid references profiles,
  created_at    timestamptz not null default now(),
  updated_by    uuid references profiles,
  updated_at    timestamptz not null default now(),
  version       int not null default 1
);

-- ------------------------------------------------------------- working logs

create table decision_log (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations on delete cascade,
  project_id    uuid references projects on delete cascade,
  meeting_name  text,
  met_on        date,
  location      text,
  participants  text,
  decision      text not null,
  status        decision_state not null default 'proposed',
  action_owner  uuid references profiles,
  next_step     text,
  due_target    date,
  due_actual    date,
  due_confirmed boolean not null default false,
  visibility    visibility_tier not null default 'internal',
  created_by    uuid references profiles,
  created_at    timestamptz not null default now(),
  updated_by    uuid references profiles,
  updated_at    timestamptz not null default now(),
  version       int not null default 1
);

create table status_updates (
  id                 uuid primary key default gen_random_uuid(),
  org_id             uuid not null references organizations on delete cascade,
  project_id         uuid references projects on delete cascade,
  updated_on         date not null,
  prepared_by        uuid references profiles,
  recent_progress    text,
  next_actions       text,
  pending_decisions  text,
  upcoming_milestones text,
  visibility         visibility_tier not null default 'internal',
  created_by         uuid references profiles,
  created_at         timestamptz not null default now(),
  updated_by         uuid references profiles,
  updated_at         timestamptz not null default now(),
  version            int not null default 1
);

-- --------------------------------------------------------------- documents

-- The original PDFs stay as reference. tab_number preserves the 24-tab
-- taxonomy from the physical notebook without building 24 modules.
create table documents (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations on delete cascade,
  project_id    uuid references projects on delete set null,
  tab_number    int,
  tab_name      text,
  filename      text not null,
  storage_path  text,
  doc_date      date,
  scope_code    text,
  is_template   boolean not null default false,
  is_superseded boolean not null default false,
  visibility    visibility_tier not null default 'internal',
  created_by    uuid references profiles,
  created_at    timestamptz not null default now(),
  updated_by    uuid references profiles,
  updated_at    timestamptz not null default now(),
  version       int not null default 1
);

-- ---------------------------------------------------------------- snapshots

-- Deliberately not a diff engine. "Changed by Dana on 3 Dec, restore this"
-- covers the need at four users.
create table record_snapshots (
  id          bigserial primary key,
  org_id      uuid not null,
  table_name  text not null,
  record_id   uuid not null,
  payload     jsonb not null,
  changed_by  uuid references profiles,
  changed_at  timestamptz not null default now()
);

create index on record_snapshots (org_id, table_name, record_id, changed_at desc);
