-- The site's own web address.
--
-- Beside the address and the phone, for the same reason: these three are what
-- you reach for when you need the place rather than a person.

alter table projects add column if not exists site_url text;

update projects
   set site_url = 'https://ms.humboldtunified.com/'
 where slug = 'bradshaw-mountain-middle-school'
   and site_url is null;
