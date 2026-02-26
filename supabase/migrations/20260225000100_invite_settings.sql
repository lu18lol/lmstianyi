-- invite_settings table and RLS
create table if not exists public.invite_settings (
  id int primary key default 1,
  invite_code text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.invite_settings enable row level security;

-- Allow unauthenticated (anon) to read only if active
create policy "anon can read active invite"
on public.invite_settings for select
to anon
using (active = true);

-- Allow authenticated to read always
create policy "authenticated can read invite"
on public.invite_settings for select
to authenticated
using (true);

-- Only admin can update/insert
create policy "admin can update invite"
on public.invite_settings for update
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "admin can insert invite"
on public.invite_settings for insert
to authenticated
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Seed default invite (id fixed at 1)
insert into public.invite_settings (id, invite_code, active)
values (1, 'JIDA-2025', true)
on conflict (id) do nothing;

