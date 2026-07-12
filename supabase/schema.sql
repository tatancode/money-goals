-- Nest Egg schema
-- Safe to run in the Supabase SQL editor for your project, whether it's a
-- brand-new project or the one already wired up to this app (in which case
-- the `create table if not exists` statements below are no-ops and only the
-- policies actually apply).
--
-- Design note: this app is shared by a couple. Each row is tagged with
-- user_id (whoever added it, used to attribute "added by ___" in the UI),
-- but access itself is NOT restricted by owner — every authenticated user
-- can read and write every row, so both partners see the same shared
-- goals/contributions/reward spends. reward_settings keeps one row per
-- user; the app treats whichever row was updated most recently as the
-- household's current reward rate.
--
-- If you already had different (more restrictive) RLS policies on these
-- tables from before, Postgres combines multiple permissive policies with
-- OR, so adding the "authenticated ... (true)" policies below is enough to
-- open access up without needing to find and drop the old ones. If you want
-- to clean up old policies instead of leaving them alongside the new ones,
-- list them first with:
--   select policyname, tablename from pg_policies
--   where tablename in ('goals','contributions','reward_spends','reward_settings');

create extension if not exists "pgcrypto";

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  emoji text not null default '🎯',
  color text not null default 'mint',
  target_amount numeric(12, 2) not null check (target_amount > 0),
  saved_amount numeric(12, 2) not null default 0 check (saved_amount >= 0),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid not null references goals (id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  note text,
  contributor text,
  -- The household's reward rate at the moment this contribution was made,
  -- so later changes to the rate don't retroactively change what past
  -- contributions earned.
  reward_percent numeric(5, 2) not null default 10,
  created_at timestamptz not null default now()
);

-- Safety net for tables created before reward_percent existed.
alter table contributions
  add column if not exists reward_percent numeric(5, 2) not null default 10;

create index if not exists contributions_goal_id_idx on contributions (goal_id);

-- Keep goals.saved_amount / completed_at in sync with contributions
-- atomically (in the same transaction as the insert), so concurrent
-- contributions from both partners can't race each other or leave the
-- goal's total out of sync with its contributions.
create or replace function nest_egg_apply_contribution() returns trigger as $$
begin
  update goals
  set
    saved_amount = saved_amount + new.amount,
    completed_at = case
      when completed_at is null and saved_amount + new.amount >= target_amount
        then now()
      else completed_at
    end
  where id = new.goal_id;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_contributions_apply on contributions;
create trigger trg_contributions_apply
  after insert on contributions
  for each row execute function nest_egg_apply_contribution();

create table if not exists reward_spends (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  description text not null,
  spender text,
  created_at timestamptz not null default now()
);

-- One row per user; the app reads back whichever row was updated most
-- recently and treats it as the shared household rate.
create table if not exists reward_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reward_percent numeric(5, 2) not null default 10 check (
    reward_percent >= 0
    and reward_percent <= 100
  ),
  updated_at timestamptz not null default now()
);

-- Safety net in case reward_settings.user_id isn't already unique/PK on an
-- existing table — needed for the app's upsert(onConflict: 'user_id').
create unique index if not exists reward_settings_user_id_key
  on reward_settings (user_id);

alter table goals enable row level security;
alter table contributions enable row level security;
alter table reward_spends enable row level security;
alter table reward_settings enable row level security;

drop policy if exists "authenticated read goals" on goals;
create policy "authenticated read goals" on goals
  for select to authenticated using (true);
drop policy if exists "authenticated insert goals" on goals;
create policy "authenticated insert goals" on goals
  for insert to authenticated with check (true);
drop policy if exists "authenticated update goals" on goals;
create policy "authenticated update goals" on goals
  for update to authenticated using (true) with check (true);
drop policy if exists "authenticated delete goals" on goals;
create policy "authenticated delete goals" on goals
  for delete to authenticated using (true);

drop policy if exists "authenticated read contributions" on contributions;
create policy "authenticated read contributions" on contributions
  for select to authenticated using (true);
drop policy if exists "authenticated insert contributions" on contributions;
create policy "authenticated insert contributions" on contributions
  for insert to authenticated with check (true);

drop policy if exists "authenticated read reward_spends" on reward_spends;
create policy "authenticated read reward_spends" on reward_spends
  for select to authenticated using (true);
drop policy if exists "authenticated insert reward_spends" on reward_spends;
create policy "authenticated insert reward_spends" on reward_spends
  for insert to authenticated with check (true);

drop policy if exists "authenticated read reward_settings" on reward_settings;
create policy "authenticated read reward_settings" on reward_settings
  for select to authenticated using (true);
drop policy if exists "authenticated upsert reward_settings" on reward_settings;
create policy "authenticated upsert reward_settings" on reward_settings
  for insert to authenticated with check (true);
drop policy if exists "authenticated update reward_settings" on reward_settings;
create policy "authenticated update reward_settings" on reward_settings
  for update to authenticated using (true) with check (true);
