-- Nest Egg schema
-- Run this in the Supabase SQL editor for your project.
--
-- Design note: this app is meant to be shared by a couple. Any authenticated
-- user can see and edit all goals/contributions/reward spends (there is no
-- per-row ownership) so both partners see the same shared savings data.
-- reward_settings is the one exception: it is a single shared row (id = 1)
-- controlling the reward percentage for the whole household.

create extension if not exists "pgcrypto";

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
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
  goal_id uuid not null references goals (id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  note text,
  contributor text,
  created_at timestamptz not null default now()
);

create index if not exists contributions_goal_id_idx on contributions (goal_id);

create table if not exists reward_spends (
  id uuid primary key default gen_random_uuid(),
  amount numeric(12, 2) not null check (amount > 0),
  description text not null,
  spender text,
  created_at timestamptz not null default now()
);

-- Single shared row (id always 1) so both partners see/change the same
-- household reward rate.
create table if not exists reward_settings (
  id int primary key default 1 check (id = 1),
  reward_percent numeric(5, 2) not null default 10 check (
    reward_percent >= 0
    and reward_percent <= 100
  ),
  updated_at timestamptz not null default now()
);

insert into reward_settings (id, reward_percent)
values (1, 10)
on conflict (id) do nothing;

alter table goals enable row level security;
alter table contributions enable row level security;
alter table reward_spends enable row level security;
alter table reward_settings enable row level security;

create policy "authenticated read goals" on goals
  for select to authenticated using (true);
create policy "authenticated insert goals" on goals
  for insert to authenticated with check (true);
create policy "authenticated update goals" on goals
  for update to authenticated using (true) with check (true);
create policy "authenticated delete goals" on goals
  for delete to authenticated using (true);

create policy "authenticated read contributions" on contributions
  for select to authenticated using (true);
create policy "authenticated insert contributions" on contributions
  for insert to authenticated with check (true);

create policy "authenticated read reward_spends" on reward_spends
  for select to authenticated using (true);
create policy "authenticated insert reward_spends" on reward_spends
  for insert to authenticated with check (true);

create policy "authenticated read reward_settings" on reward_settings
  for select to authenticated using (true);
create policy "authenticated update reward_settings" on reward_settings
  for update to authenticated using (true) with check (true);
