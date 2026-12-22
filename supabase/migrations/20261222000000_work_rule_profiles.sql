create table if not exists public.work_rule_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint work_rule_profiles_profile_object check (jsonb_typeof(profile) = 'object')
);
alter table public.work_rule_profiles enable row level security;
create policy "Users can read their own work rule profile"
  on public.work_rule_profiles for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can insert their own work rule profile"
  on public.work_rule_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their own work rule profile"
  on public.work_rule_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
