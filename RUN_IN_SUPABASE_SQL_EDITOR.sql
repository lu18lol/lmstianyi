-- 请复制以下所有 SQL 到 Supabase SQL Editor 并运行
-- 地址: https://supabase.com/dashboard/project/uifjvtgjioemplshumww/sql/new

-- 1. 创建邀请码设置表
create table if not exists public.invite_settings (
  id int primary key default 1,
  invite_code text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 2. 开启行级安全 (RLS)
alter table public.invite_settings enable row level security;

-- 3. 允许匿名用户读取启用的邀请码 (用于注册页校验)
drop policy if exists "anon can read active invite" on public.invite_settings;
create policy "anon can read active invite"
on public.invite_settings for select
to anon
using (active = true);

-- 4. 允许已登录用户读取所有邀请码配置 (用于后台管理)
drop policy if exists "authenticated can read invite" on public.invite_settings;
create policy "authenticated can read invite"
on public.invite_settings for select
to authenticated
using (true);

-- 5. 允许管理员更新邀请码配置 (通过 user_metadata 或 profiles 角色判断)
-- 这里使用 profiles 表做权限检查，确保安全性
drop policy if exists "admin can update invite" on public.invite_settings;
create policy "admin can update invite"
on public.invite_settings for update
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- 6. 允许管理员插入邀请码配置 (仅首次初始化需要)
drop policy if exists "admin can insert invite" on public.invite_settings;
create policy "admin can insert invite"
on public.invite_settings for insert
to authenticated
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- 7. 初始化默认数据 (如果表为空)
insert into public.invite_settings (id, invite_code, active)
values (1, 'JIDA-2025', true)
on conflict (id) do nothing;

-- 8. [可选] 修复 profiles 表的递归策略 (防止登录报错)
drop policy if exists "Admins can read all profiles" on public.profiles;

-- 9. 扩展 profiles 表结构，便于后台展示用户信息
alter table public.profiles add column if not exists username text default '';
alter table public.profiles add column if not exists name text default '';
alter table public.profiles add column if not exists position text default '';
alter table public.profiles add column if not exists email text;

-- 10. 替换注册触发函数：从 auth.users 的 user_metadata 同步用户名与姓名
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

-- 11. 确保触发器存在（可重复执行）
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 12. 回填历史用户的 username/name
update public.profiles p
set
  username = coalesce(u.raw_user_meta_data->>'username', p.username),
  name = coalesce(u.raw_user_meta_data->>'name', p.name),
  email = u.email
from auth.users u
where p.id = u.id;

-- 13. 提供管理员专用的用户列表函数（避免直接开放 profiles 全表读）
create or replace function public.admin_list_profiles()
returns setof public.profiles
language plpgsql
security definer
as $$
begin
  if exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
    return query select * from public.profiles order by created_at desc nulls last;
  else
    return;
  end if;
end;
$$;

-- 14. 用户学习进度表
create table if not exists public.user_lesson_progress (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  lesson_id bigint references public.lessons(id) on delete cascade not null,
  status text default 'in_progress', -- 'in_progress', 'completed'
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, lesson_id)
);

-- 15. 用户测验记录表
create table if not exists public.user_quiz_attempts (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  lesson_id bigint references public.lessons(id) on delete cascade not null,
  score int default 0,
  answers jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- 16. 用户清单进度表
create table if not exists public.user_checklist_progress (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  lesson_id bigint references public.lessons(id) on delete cascade not null,
  items jsonb default '[]'::jsonb,
  completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, lesson_id)
);

-- 17. 开启进度表 RLS
alter table public.user_lesson_progress enable row level security;
alter table public.user_quiz_attempts enable row level security;
alter table public.user_checklist_progress enable row level security;

-- 18. 进度表 RLS 策略 (用户只能读写自己的数据)
-- 如果策略已存在，先删除再创建，避免报错
drop policy if exists "Users can read own progress" on public.user_lesson_progress;
drop policy if exists "Users can update own progress" on public.user_lesson_progress;
drop policy if exists "Users can modify own progress" on public.user_lesson_progress;
drop policy if exists "Users can read own quiz attempts" on public.user_quiz_attempts;
drop policy if exists "Users can insert own quiz attempts" on public.user_quiz_attempts;
drop policy if exists "Users can read own checklist progress" on public.user_checklist_progress;
drop policy if exists "Users can update own checklist progress" on public.user_checklist_progress;
drop policy if exists "Users can modify own checklist progress" on public.user_checklist_progress;

create policy "Users can read own progress"
  on public.user_lesson_progress for select
  using (auth.uid() = user_id);

create policy "Users can update own progress"
  on public.user_lesson_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can modify own progress"
  on public.user_lesson_progress for update
  using (auth.uid() = user_id);

create policy "Users can read own quiz attempts"
  on public.user_quiz_attempts for select
  using (auth.uid() = user_id);

create policy "Users can insert own quiz attempts"
  on public.user_quiz_attempts for insert
  with check (auth.uid() = user_id);

create policy "Users can read own checklist progress"
  on public.user_checklist_progress for select
  using (auth.uid() = user_id);

create policy "Users can update own checklist progress"
  on public.user_checklist_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can modify own checklist progress"
  on public.user_checklist_progress for update
  using (auth.uid() = user_id);

-- 12.1 允许管理员更新用户信息 (UserManage 需要)
drop policy if exists "Admins can update all profiles" on public.profiles;
create policy "Admins can update all profiles"
  on public.profiles for update
  to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- 20. 获取学员进度函数 (仅管理员可用)
create or replace function public.get_student_progress(target_user_id uuid)
returns table (
  lesson_id bigint,
  lesson_title text,
  lesson_seq int,
  learn_status text,
  quiz_score int,
  checklist_completed boolean,
  checklist_items jsonb
)
language plpgsql
security definer
as $$
begin
  -- 检查调用者是否为管理员
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
    raise exception 'Access denied';
  end if;

  return query
  select
    l.id,
    l.title,
    l.seq,
    coalesce(ulp.status, 'not_started'),
    coalesce(uqa.score, 0),
    coalesce(ucp.completed, false),
    coalesce(ucp.items, '[]'::jsonb)
  from public.lessons l
  left join public.user_lesson_progress ulp on l.id = ulp.lesson_id and ulp.user_id = target_user_id
  left join public.user_quiz_attempts uqa on l.id = uqa.lesson_id and uqa.user_id = target_user_id
  left join public.user_checklist_progress ucp on l.id = ucp.lesson_id and ucp.user_id = target_user_id
  order by l.seq asc;
end;
$$;
