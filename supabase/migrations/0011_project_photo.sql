-- A photograph on the project record.
--
-- Three columns, not one. The path is useless without alt text, and a photo
-- with no recorded source is the thing that becomes a problem later: the team
-- will not remember in March where a picture came from. Credit is a plain
-- text field so it can hold a photographer, a licence, or "our own".

alter table projects add column if not exists photo_path   text;
alter table projects add column if not exists photo_alt    text;
alter table projects add column if not exists photo_credit text;

update projects
   set photo_path   = '/bradshaw-sign.webp',
       photo_alt    = 'The Bradshaw Mountain Middle School entrance sign: a red monument sign with the Bruin crest, a digital message board below it and the Humboldt Unified School District mark on the base, with the campus and chain link fence behind.',
       photo_credit = 'Source unverified. Placeholder from a web search, December 2026. Replace before any public use.'
 where slug = 'bradshaw-mountain-middle-school'
   and photo_path is null;
