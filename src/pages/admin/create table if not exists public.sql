create table if not exists public.invite_settings (
  id int primary key default 1,
  invite_code text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.invite_settings enable row level security;

drop policy if exists "anon can read active invite" on public.invite_settings;
create policy "anon can read active invite"
on public.invite_settings for select
to anon
using (active = true);

drop policy if exists "authenticated can read invite" on public.invite_settings;
create policy "authenticated can read invite"
on public.invite_settings for select
to authenticated
using (true);

drop policy if exists "admin can update invite" on public.invite_settings;
create policy "admin can update invite"
on public.invite_settings for update
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "admin can insert invite" on public.invite_settings;
create policy "admin can insert invite"
on public.invite_settings for insert
to authenticated
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

insert into public.invite_settings (id, invite_code, active)
values (1, 'JIDA-2025', true)
on conflict (id) do nothing;