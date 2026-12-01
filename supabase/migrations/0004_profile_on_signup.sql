-- A profile row is what makes a signed-in user a member. Without one,
-- app.is_member() is false and every policy denies, so this has to happen
-- automatically the moment an account is created.

create or replace function app.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, is_caretaker)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    false
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function app.handle_new_user();

-- Caretaker is never self-granted. Promote by hand, deliberately:
--   update profiles set is_caretaker = true where id = '<uuid>';
