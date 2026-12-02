-- One status, chosen by a person.
--
-- The dashboard card was deriving a status from the project's phase and the
-- client's approval_status, so a job could read "pilot" on its own page and
-- "In review" on the card at the same time. Two vocabularies for one idea,
-- neither of them editable. This replaces the guesswork with a field.
--
-- phase is left in place rather than dropped: it is referenced in the PRD and
-- nothing is gained by destroying data mid-build. It is no longer shown.

do $$ begin
  create type project_status as enum (
    'lead',        -- an enquiry, nothing agreed
    'proposed',    -- submitted, awaiting a decision
    'approved',    -- commissioned
    'scheduled',   -- dates on the calendar
    'in_progress', -- on the wall
    'installed',   -- finished and dedicated
    'on_hold',     -- paused, not dead
    'declined'     -- dead
  );
exception when duplicate_object then null; end $$;

alter table projects add column if not exists status project_status;

-- Bradshaw is proposed, not a district-approved commission. The notebook and
-- the naming standard are both explicit about it.
update projects
   set status = case
     when phase = 'complete' then 'installed'::project_status
     when phase = 'active'   then 'in_progress'::project_status
     else 'proposed'::project_status
   end
 where status is null;

alter table projects alter column status set default 'lead';
alter table projects alter column status set not null;
