create table public.payroll_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payroll_profiles_profile_object check (jsonb_typeof(profile) = 'object')
);

alter table public.payroll_profiles enable row level security;

revoke all on table public.payroll_profiles from anon;
grant select, insert, update, delete on table public.payroll_profiles to authenticated;

create policy "payroll_profiles_select_own"
on public.payroll_profiles for select to authenticated
using ((select auth.uid()) = user_id);

create policy "payroll_profiles_insert_own"
on public.payroll_profiles for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "payroll_profiles_update_own"
on public.payroll_profiles for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "payroll_profiles_delete_own"
on public.payroll_profiles for delete to authenticated
using ((select auth.uid()) = user_id);
