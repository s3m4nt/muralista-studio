-- Projects need a stable URL segment. Independent of the business name,
-- which is still unsettled.

alter table projects add column if not exists slug text;

update projects
set slug = 'bradshaw-mountain-middle-school'
where slug is null and name like 'Bradshaw Mountain Middle%';

create unique index if not exists projects_org_slug_idx
  on projects (org_id, slug);
