-- 学習記録（CLAUDE.md §4.1 の StudyLog）。理解度・進捗量の列は持たない（§1.2）
create table if not exists public.study_logs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- 端末で発番した ID（crypto.randomUUID など）。ユーザーごとに一意
  id text not null,
  date date not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  subject_id text,
  mode text not null check (mode in ('ritsudo', 'mukyu')),
  minutes integer not null check (minutes >= 0),
  completed boolean not null default false,
  resonance boolean not null default false,
  lamps_earned integer not null check (lamps_earned >= 0),
  -- MAX_REFLECTION_LENGTH（data/balance.ts）と揃える
  reflection text check (char_length(reflection) <= 140),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists study_logs_user_date_idx on public.study_logs (user_id, date);

-- 本人の記録だけを読み書きできるようにする
alter table public.study_logs enable row level security;

drop policy if exists "study_logs_select_own" on public.study_logs;
create policy "study_logs_select_own" on public.study_logs
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "study_logs_insert_own" on public.study_logs;
create policy "study_logs_insert_own" on public.study_logs
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "study_logs_update_own" on public.study_logs;
create policy "study_logs_update_own" on public.study_logs
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
