-- Apply in Supabase SQL Editor. Review policies before production use.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  exam_year integer check (exam_year between 2027 and 2035),
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.learning_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (subject in ('SFT','ET','ICT')),
  item_key text not null,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(user_id, subject, item_key)
);

create table if not exists public.study_sessions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  study_date date not null default current_date,
  minutes integer not null check (minutes between 1 and 1440),
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) <= 80),
  body text not null check (char_length(body) <= 2000),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.learning_progress enable row level security;
alter table public.study_sessions enable row level security;
alter table public.announcements enable row level security;

create policy "profile owner can read" on public.profiles for select using (auth.uid() = id);
create policy "profile owner can insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profile owner can update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "students manage own progress" on public.learning_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "students manage own study sessions" on public.study_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "signed in users read announcements" on public.announcements for select using (auth.uid() is not null);
-- Announcement insert/update/delete policies are intentionally omitted until an
-- admin role is securely provisioned and checked server-side. Never trust UI-only admin flags.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('learning-pdfs', 'learning-pdfs', false, 52428800, array['application/pdf'])
on conflict (id) do nothing;

create policy "signed-in users can read learning PDFs" on storage.objects
for select to authenticated using (bucket_id = 'learning-pdfs');
-- Upload/delete policies should be added only for verified admins after role provisioning.
