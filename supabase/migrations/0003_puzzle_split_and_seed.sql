-- MuralWorks 0003
--
-- Part 1 fixes a design flaw found while seeding: row-level security
-- protects ROWS, not columns. A school row holds both its public name and
-- its restricted letter-extraction key. There is no visibility value that
-- is correct for both, so the restricted half moves to its own table.
--
-- Part 2 seeds the real Bradshaw data from the notebook.

-- ============================================ Part 1: split the puzzle keys

create table if not exists puzzle_keys (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references organizations on delete cascade,
  school_id      uuid not null references schools on delete cascade unique,
  puzzle_answer  text not null,
  wheel_position int,
  letter_indexes int[],
  extract_output text,
  visibility     visibility_tier not null default 'restricted',
  created_by     uuid references profiles,
  created_at     timestamptz not null default now(),
  updated_by     uuid references profiles,
  updated_at     timestamptz not null default now(),
  version        int not null default 1
);

comment on table puzzle_keys is
  'Caretakers only. The district wheel extraction key. Never on a school worksheet.';
comment on column puzzle_keys.puzzle_answer is
  'NOT derivable from the school name. Middle and high school are disambiguated by hand.';
comment on column puzzle_keys.wheel_position is
  'Order on the administration wheel. Does not match the school directory order.';

alter table schools
  drop column if exists puzzle_answer,
  drop column if exists wheel_position,
  drop column if exists letter_indexes,
  drop column if exists extract_output;

-- Same four policies, same trigger, same grants as every other table.
alter table puzzle_keys enable row level security;

create policy puzzle_keys_select on puzzle_keys
  for select using (app.can_read(visibility));
create policy puzzle_keys_insert on puzzle_keys
  for insert with check (app.can_write(visibility));
create policy puzzle_keys_update on puzzle_keys
  for update using (app.can_write(visibility)) with check (app.can_write(visibility));
create policy puzzle_keys_delete on puzzle_keys
  for delete using (app.is_caretaker());

create trigger puzzle_keys_touch
  before insert or update on puzzle_keys
  for each row execute function app.touch_and_snapshot();

grant select on puzzle_keys to authenticated;
grant insert, update, delete on puzzle_keys to authenticated;
-- Deliberately NOT granted to anon. Restricted content has no public path.

-- ===================================================== Part 2: seed

insert into organizations (name, short_code, approval_status, visibility)
values ('Humboldt Unified School District', 'husd', 'proposed', 'public');

insert into initiatives (org_id, name, approval_status, visibility)
select id, 'Humboldt Unified School District Mural Initiative', 'proposed', 'public'
from organizations where short_code = 'husd';

-- The ten school identities. Names are public; keys are not.
insert into schools (org_id, name, directory_no, visibility)
select o.id, s.name, s.dir, 'public'
from organizations o,
(values
  ('Bradshaw Mountain Middle School',  1),
  ('Bradshaw Mountain High School',    2),
  ('Coyote Springs Elementary School', 3),
  ('Granville Elementary School',      4),
  ('Humboldt Elementary School',       5),
  ('Lake Valley Elementary School',    6),
  ('Liberty Traditional School',       7),
  ('Mountain View Elementary School',  8),
  ('Pronghorn Ridge Middle School',    9),
  ('Bright Futures Preschool',        10)
) as s(name, dir)
where o.short_code = 'husd';

-- Restricted. Verified: these ten extractions concatenate to the command.
insert into puzzle_keys (org_id, school_id, puzzle_answer, wheel_position, letter_indexes, extract_output)
select o.id, sc.id, k.answer, k.wheel, k.idx, k.out
from organizations o
join schools sc on sc.org_id = o.id
join (values
  ('Bradshaw Mountain Middle School',  'BRADSHAW',        1, array[3],        'A'),
  ('Coyote Springs Elementary School', 'COYOTE SPRINGS',  2, array[1,5,10],   'CTI'),
  ('Lake Valley Elementary School',    'LAKE VALLEY',     3, array[5,6],      'VA'),
  ('Mountain View Elementary School',  'MOUNTAIN VIEW',   4, array[5,11],     'TE'),
  ('Humboldt Elementary School',       'HUMBOLDT',        5, array[8],        'T'),
  ('Pronghorn Ridge Middle School',    'PRONGHORN RIDGE', 6, array[6,14],     'HE'),
  ('Bright Futures Preschool',         'BRIGHT FUTURES',  7, array[8],        'U'),
  ('Granville Elementary School',      'GRANVILLE',       8, array[5,7],      'VL'),
  ('Bradshaw Mountain High School',    'BRADSHAW HIGH',   9, array[10,11,12], 'IGH'),
  ('Liberty Traditional School',       'LIBERTY',        10, array[6],        'T')
) as k(school, answer, wheel, idx, out) on k.school = sc.name
where o.short_code = 'husd';

-- The pilot project.
insert into projects (org_id, initiative_id, name, phase, location, description, visibility)
select o.id, i.id,
  'Bradshaw Mountain Middle School Mural Project',
  'pilot',
  'Dewey, Arizona',
  'Transforming an existing campus wall into original artwork inspired by the school''s Bruin identity, Arizona surroundings and the spirit of learning, with an eight-piece campus discovery puzzle.',
  'public'
from organizations o
join initiatives i on i.org_id = o.id
where o.short_code = 'husd';

insert into project_schools (project_id, school_id)
select p.id, s.id from projects p, schools s
where p.name like 'Bradshaw Mountain Middle%' and s.name = 'Bradshaw Mountain Middle School';

-- Three surfaces, not one. Ranges, not values. Nothing field verified.
insert into wall_surfaces
  (project_id, label, width_low_ft, width_high_ft, height_low_ft, height_high_ft,
   area_sq_ft, surface_type, condition_notes, is_field_verified, visibility)
select p.id, w.label, w.wlo, w.whi, w.hlo, w.hhi, w.area, 'Concrete block', w.notes, false, 'internal'
from projects p,
(values
  ('Main face',    36, 40, 9, 10, 380, 'Primary painting area. Walk-through openings at both ends.'),
  ('Left return',  null, null, null, null, null, 'Angled section. Dimensions not yet taken.'),
  ('Right return', null, null, null, null, null, 'Angled section. Dimensions not yet taken.')
) as w(label, wlo, whi, hlo, hhi, area, notes)
where p.name like 'Bradshaw Mountain Middle%';

-- Eight accent pieces, placeholders until the clue design is settled.
insert into satellite_artworks (project_id, sequence_no, campus_location, clue_notes, visibility)
select p.id, g, 'Not yet sited', 'Artwork, clue sequence and puzzle mechanics still in development.', 'internal'
from projects p, generate_series(1, 8) g
where p.name like 'Bradshaw Mountain Middle%';

-- Programs sit beside projects, not under schools.
insert into programs (org_id, initiative_id, name, kind, description, visibility)
select o.id, i.id, pr.name, pr.kind, pr.descr, 'internal'
from organizations o
join initiatives i on i.org_id = o.id,
(values
  ('HUSD Mural Fundraising & Student Rewards Program', 'fundraising',
   'School campaigns, community donations, student rewards and sponsorships.'),
  ('School Mural Puzzle Adventure', 'local_puzzle',
   'The individual school puzzle, free folded worksheet and school-name solution.'),
  ('HUSD District-Wide Mural Mystery', 'district_puzzle',
   'The ten school-name keys, central wheel decoding and proposed UV finale.'),
  ('District Signature Pattern', 'motif',
   'A repeated geographic arrangement of school identities. Not the puzzle.'),
  ('HUSD Unified Mascot Character Collection', 'characters',
   'Ten original, visually unified school characters culminating in the group selfie.'),
  ('The Bradshaw Mountain Middle School Mural Project Documentary', 'documentary',
   'Photographs, interviews and video documenting the creative journey.')
) as pr(name, kind, descr)
where o.short_code = 'husd';

-- The 29 November baseline, as written.
insert into status_updates
  (org_id, project_id, updated_on, recent_progress, next_actions,
   pending_decisions, upcoming_milestones, visibility)
select o.id, p.id, date '2026-11-29',
  'Active pilot in early concept development. Artists Dana Cohn and L.HUNT developing initial concepts.',
  'Field verification of wall dimensions. Detailed clue design for the eight satellite artworks.',
  'Ten-school and district-office expansion is proposed, not a district-approved commission.',
  'December 9 2026: artist interviews and concept reveals, at Dana Cohn''s Prescott home with Tim Manos.',
  'internal'
from organizations o
join projects p on p.org_id = o.id
where o.short_code = 'husd';
