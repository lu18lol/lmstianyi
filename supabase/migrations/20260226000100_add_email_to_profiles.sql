-- 1. Add email column to profiles
alter table public.profiles add column if not exists email text;

-- 2. Backfill email from auth.users
update public.profiles p
set email = u.email
from auth.users u
where p.id = u.id;

-- 3. Update handle_new_user to sync email
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, role, username, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    coalesce(new.raw_user_meta_data->>'username', ''),
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.email
  )
  on conflict (id) do update set
    role = excluded.role,
    username = excluded.username,
    name = excluded.name,
    email = excluded.email;
  return new;
end;
$$ language plpgsql security definer;