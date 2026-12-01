-- Display identity. The trigger in 0004 falls back to the local part of the
-- email, which gives you names like "bdy-dev". Set the real ones.
--
-- Colour supports identification, it never carries it alone. Initials and
-- the full name are always present, per the accessibility note in the PRD.

alter table profiles
  add column if not exists initials text
    generated always as (
      upper(
        left(split_part(full_name, ' ', 1), 1) ||
        coalesce(nullif(left(split_part(full_name, ' ', 2), 1), ''), '')
      )
    ) stored;

update profiles
set full_name = 'Brian Young',
    avatar_color = '#c87f4f'
where id = (select id from auth.users where email = 'bdy-dev@proton.me');

-- The other three caretakers, once they have accounts:
--   Dana Cohn   #7fa8c8
--   L.HUNT      #a8c87f
--   Tim Manos   #c87fa8
