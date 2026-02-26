
-- Create user_lesson_progress table
create table if not exists public.user_lesson_progress (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  lesson_id bigint references public.lessons(id) on delete cascade not null,
  status text default 'in_progress', -- 'in_progress', 'completed'
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, lesson_id)
);

-- Enable RLS
alter table public.user_lesson_progress enable row level security;

-- Policies
create policy "Users can read own progress"
  on public.user_lesson_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert own progress"
  on public.user_lesson_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update own progress"
  on public.user_lesson_progress for update
  using (auth.uid() = user_id);

-- Create user_quiz_attempts table
create table if not exists public.user_quiz_attempts (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  lesson_id bigint references public.lessons(id) on delete cascade not null,
  score int not null default 0,
  answers jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.user_quiz_attempts enable row level security;

-- Policies
create policy "Users can read own quiz attempts"
  on public.user_quiz_attempts for select
  using (auth.uid() = user_id);

create policy "Users can insert own quiz attempts"
  on public.user_quiz_attempts for insert
  with check (auth.uid() = user_id);

-- Create user_checklist_progress table
create table if not exists public.user_checklist_progress (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  lesson_id bigint references public.lessons(id) on delete cascade not null,
  items jsonb default '[]'::jsonb, -- Store checked status and inputs
  completed boolean default false,
  updated_at timestamptz default now(),
  unique(user_id, lesson_id)
);

-- Enable RLS
alter table public.user_checklist_progress enable row level security;

-- Policies
create policy "Users can read own checklist progress"
  on public.user_checklist_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert own checklist progress"
  on public.user_checklist_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update own checklist progress"
  on public.user_checklist_progress for update
  using (auth.uid() = user_id);
