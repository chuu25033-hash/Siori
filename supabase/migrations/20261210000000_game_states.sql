-- ゲーム状態（CLAUDE.md §4.1 の GameState から学習記録を除いたもの）と科目の一覧。1アカウント1行
-- 学習記録は study_logs に別に持つ（記録ごとに送り、別の端末と和集合をとるため）
create table if not exists public.game_states (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  lamps integer not null check (lamps >= 0),
  total_lamps_earned integer not null check (total_lamps_earned >= 0),
  -- MAX_CHAPTER / DAYS_IN_DECEMBER（data/balance.ts）と揃える
  chapter smallint not null check (chapter between 1 and 5),
  world_day smallint not null check (world_day between 1 and 31),
  unlocked_archives text[] not null default '{}',
  read_archives text[] not null default '{}',
  completed_missions text[] not null default '{}',
  -- Subject[]（{ id, name, archived? }）。並び順を保つため配列のまま持つ
  subjects jsonb not null default '[]'::jsonb check (jsonb_typeof(subjects) = 'array'),
  updated_at timestamptz not null default now()
);

-- 本人の行だけを読み書きできるようにする
alter table public.game_states enable row level security;

drop policy if exists "game_states_select_own" on public.game_states;
create policy "game_states_select_own" on public.game_states
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "game_states_insert_own" on public.game_states;
create policy "game_states_insert_own" on public.game_states
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "game_states_update_own" on public.game_states;
create policy "game_states_update_own" on public.game_states
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
