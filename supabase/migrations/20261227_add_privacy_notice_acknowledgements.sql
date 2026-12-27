create table if not exists public.privacy_notice_acknowledgements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  notice_version text not null check (char_length(notice_version) between 1 and 40),
  source text not null default 'login' check (source in ('login', 'signup')),
  created_at timestamptz not null default now(),
  constraint privacy_notice_acknowledgements_user_version_key unique (user_id, notice_version)
);

alter table public.privacy_notice_acknowledgements enable row level security;
revoke all on table public.privacy_notice_acknowledgements from anon, authenticated;
grant insert (user_id, notice_version, source) on table public.privacy_notice_acknowledgements to authenticated;
grant select on table public.privacy_notice_acknowledgements to service_role;

drop policy if exists "Users can record their own privacy notice acknowledgement" on public.privacy_notice_acknowledgements;
create policy "Users can record their own privacy notice acknowledgement"
on public.privacy_notice_acknowledgements
for insert
to authenticated
with check ((select auth.uid()) = user_id);
