-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create profiles table linked to auth.users
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  role text not null default 'student',
  created_at timestamptz default now()
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- Create courses table
create table if not exists public.courses (
  id bigserial primary key,
  title text not null,
  description text default '',
  cover_url text default '',
  status int default 1, -- 1: published, 0: draft
  created_at timestamptz default now()
);

-- Enable RLS for courses
alter table public.courses enable row level security;

-- Create lessons table
create table if not exists public.lessons (
  id bigserial primary key,
  course_id bigint references public.courses(id) on delete cascade not null,
  seq int not null default 1,
  title text not null,
  content_html text default '',
  video_url text default '',
  image_url text default '',
  status int default 0, -- 1: published, 0: draft
  created_at timestamptz default now()
);

-- Enable RLS for lessons
alter table public.lessons enable row level security;

-- Create lesson_questions table
create table if not exists public.lesson_questions (
  id bigserial primary key,
  lesson_id bigint references public.lessons(id) on delete cascade not null,
  type int not null, -- 1: single, 2: multiple, 3: boolean
  title text not null,
  options jsonb default '[]'::jsonb,
  answer text not null,
  explanation text default '',
  score int default 10,
  created_at timestamptz default now()
);

-- Enable RLS for lesson_questions
alter table public.lesson_questions enable row level security;

-- Create lesson_checklists table
create table if not exists public.lesson_checklists (
  id bigserial primary key,
  lesson_id bigint references public.lessons(id) on delete cascade not null,
  content text not null,
  required boolean default true,
  need_input boolean default false,
  created_at timestamptz default now()
);

-- Enable RLS for lesson_checklists
alter table public.lesson_checklists enable row level security;

-- RLS Policies

-- Profiles: Users can read their own profile, Admins can read all
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admins can read all profiles"
  on public.profiles for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Courses: Authenticated users can read published courses
create policy "Authenticated users can read published courses"
  on public.courses for select
  using (status = 1 or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can insert courses"
  on public.courses for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can update courses"
  on public.courses for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can delete courses"
  on public.courses for delete
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Lessons: Authenticated users can read published lessons (or associated with published course)
create policy "Authenticated users can read lessons"
  on public.lessons for select
  using (status = 1 or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can insert lessons"
  on public.lessons for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can update lessons"
  on public.lessons for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can delete lessons"
  on public.lessons for delete
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Lesson Questions: Authenticated users can read questions for lessons they can access
create policy "Authenticated users can read questions"
  on public.lesson_questions for select
  using (exists (select 1 from public.lessons where id = lesson_id and (status = 1 or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'))));

create policy "Admins can insert questions"
  on public.lesson_questions for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can update questions"
  on public.lesson_questions for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can delete questions"
  on public.lesson_questions for delete
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Lesson Checklists: Authenticated users can read checklists for lessons they can access
create policy "Authenticated users can read checklists"
  on public.lesson_checklists for select
  using (exists (select 1 from public.lessons where id = lesson_id and (status = 1 or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'))));

create policy "Admins can insert checklists"
  on public.lesson_checklists for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can update checklists"
  on public.lesson_checklists for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can delete checklists"
  on public.lesson_checklists for delete
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'student');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Insert initial mock data
insert into public.courses (title, description, cover_url, status)
values ('居家水光工厂实战课', '从入门到精通的销售与售后全流程培训', 'https://placeholder.com/course.jpg', 1);

-- Note: Lessons and other data should be inserted via API or another migration script
