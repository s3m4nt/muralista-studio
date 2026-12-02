-- The number for the site itself.
--
-- Not a contact row: a contact is a person you deal with, and the number you
-- ring to say the truck is at the gate belongs to the location. Keeping it on
-- the project means it sits beside the address and the map link, which is
-- where someone standing outside the building will look for it.

alter table projects add column if not exists site_phone text;

update projects
   set site_phone = '(928) 759-4900'
 where slug = 'bradshaw-mountain-middle-school'
   and site_phone is null;
