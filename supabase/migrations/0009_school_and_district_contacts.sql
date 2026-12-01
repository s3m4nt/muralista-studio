-- School and district contact information.
--
-- Tab 05 (Project Team & Contacts) is an empty folder, so none of this was in
-- the notebook. Everything below is public institutional contact information
-- from the district and school, sourced December 2026:
--   publicschoolreview.com/bradshaw-mountain-middle-school-profile
--   schooldigger.com  (district office)
--   ms.humboldtunified.com  (assistant principal)
--   en.wikipedia.org/wiki/Humboldt_Unified_School_District  (superintendent)
--
-- No individual's direct email or phone is invented here. Where a person is
-- named, only the main switchboard is recorded against them, because that is
-- the number that is actually published.

-- The project location was the placeholder 'Dewey, Arizona', which made the
-- Google Maps link land on the town rather than the campus.
update projects
   set location = '12255 E Turquoise Cir, Dewey, AZ 86327'
 where slug = 'bradshaw-mountain-middle-school'
   and location = 'Dewey, Arizona';

-- Scoped to the school, so it follows that school across every project at it.
insert into contacts (org_id, school_id, name, role, phone, notes, visibility)
select s.org_id, s.id, c.name, c.role, c.phone, c.notes, 'internal'
from schools s,
(values
  ('Bradshaw Mountain Middle School front office',
   'School office',
   '(928) 759-4900',
   '12255 E Turquoise Cir, Dewey, AZ 86327. Main switchboard. First point of contact for site access and scheduling.'),
  ('Rachel Chunglo',
   'Assistant Principal',
   '(928) 759-4900',
   'Listed on the school site. Direct email not published; reach through the front office.')
) as c(name, role, phone, notes)
where s.name = 'Bradshaw Mountain Middle School'
  and not exists (
    select 1 from contacts x where x.school_id = s.id and x.name = c.name
  );

-- Scoped to neither a school nor a project: district level, so these appear
-- on every project for this client.
insert into contacts (org_id, name, role, phone, notes, visibility)
select o.id, c.name, c.role, c.phone, c.notes, 'internal'
from organizations o,
(values
  ('Humboldt Unified School District office',
   'District office',
   '(928) 759-4000',
   '6411 N Robert Rd, Prescott Valley, AZ 86314. Approvals for the proposed district initiative run through here.'),
  ('Dr. Christine Griffin',
   'Superintendent',
   '(928) 759-4000',
   'Reach through the district office. The initiative cannot be called district-approved until this office says so.')
) as c(name, role, phone, notes)
where o.short_code = 'husd'
  and not exists (
    select 1 from contacts x
     where x.org_id = o.id and x.school_id is null and x.project_id is null
       and x.name = c.name
  );

-- Verify: 4 project team, 2 school, 2 district.
select
  count(*) filter (where project_id is not null)                      as project_team,
  count(*) filter (where school_id is not null)                       as school,
  count(*) filter (where school_id is null and project_id is null)    as district
from contacts;
