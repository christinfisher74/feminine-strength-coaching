-- Run this once in Supabase > SQL Editor for the dashboard database.
create table if not exists public.life_dashboard_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.life_dashboard_data enable row level security;
drop policy if exists "Users can read their own life dashboard" on public.life_dashboard_data;
create policy "Users can read their own life dashboard"
on public.life_dashboard_data for select to authenticated
using (auth.uid() = user_id);
drop policy if exists "Users can insert their own life dashboard" on public.life_dashboard_data;
create policy "Users can insert their own life dashboard"
on public.life_dashboard_data for insert to authenticated
with check (auth.uid() = user_id);
drop policy if exists "Users can update their own life dashboard" on public.life_dashboard_data;
create policy "Users can update their own life dashboard"
on public.life_dashboard_data for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
