-- External AI OAuth client isolation.
-- Safe default: no OAuth client can read anything until an administrator explicitly
-- approves a (client_id, user_id) pair in private.external_ai_client_allowlist.
-- Normal app sessions have no client_id claim and retain the existing RLS behavior.

create schema if not exists private;

create table if not exists private.external_ai_client_allowlist (
  client_id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  read_tables text[] not null default array['shift_days', 'user_settings']::text[],
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by uuid,
  primary key (client_id, user_id),
  constraint external_ai_read_tables_allowlist_check
    check (read_tables <@ array['shift_days', 'user_settings']::text[])
);

alter table private.external_ai_client_allowlist enable row level security;
revoke all on private.external_ai_client_allowlist from public, anon, authenticated, service_role;

create or replace function private.external_ai_can_read_table(p_table text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select
    auth.uid() is not null
    and auth.jwt() ->> 'client_id' is not null
    and not coalesce(public.is_admin(), false)
    and exists (
      select 1
      from private.external_ai_client_allowlist a
      where a.client_id = auth.jwt() ->> 'client_id'
        and a.user_id = auth.uid()
        and a.enabled
        and p_table = any(a.read_tables)
    );
$function$;

revoke all on function private.external_ai_can_read_table(text) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.external_ai_can_read_table(text) to authenticated;

-- Apply a restrictive guard to every existing RLS-enabled public table.
-- Restrictive policies are ANDed with existing permissive policies, so admin
-- SELECT policies cannot broaden an external AI token's access.
do $block$
declare
  t record;
begin
  for t in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p')
      and c.relrowsecurity
  loop
    execute format('drop policy if exists ext_ai_guard_select on public.%I', t.relname);
    execute format(
      'create policy ext_ai_guard_select on public.%I as restrictive for select to authenticated using ((auth.jwt() ->> ''client_id'') is null or private.external_ai_can_read_table(%L))',
      t.relname, t.relname
    );

    execute format('drop policy if exists ext_ai_guard_insert on public.%I', t.relname);
    execute format(
      'create policy ext_ai_guard_insert on public.%I as restrictive for insert to authenticated with check ((auth.jwt() ->> ''client_id'') is null)',
      t.relname
    );

    execute format('drop policy if exists ext_ai_guard_update on public.%I', t.relname);
    execute format(
      'create policy ext_ai_guard_update on public.%I as restrictive for update to authenticated using ((auth.jwt() ->> ''client_id'') is null) with check ((auth.jwt() ->> ''client_id'') is null)',
      t.relname
    );

    execute format('drop policy if exists ext_ai_guard_delete on public.%I', t.relname);
    execute format(
      'create policy ext_ai_guard_delete on public.%I as restrictive for delete to authenticated using ((auth.jwt() ->> ''client_id'') is null)',
      t.relname
    );
  end loop;
end;
$block$;

-- The allowlist helper validates client and user, while this second restrictive
-- policy enforces row ownership even when another permissive policy grants admins
-- broader visibility.
drop policy if exists ext_ai_guard_owner on public.shift_days;
create policy ext_ai_guard_owner on public.shift_days
  as restrictive for select to authenticated
  using ((auth.jwt() ->> 'client_id') is null or user_id = (select auth.uid()));

drop policy if exists ext_ai_guard_owner on public.user_settings;
create policy ext_ai_guard_owner on public.user_settings
  as restrictive for select to authenticated
  using ((auth.jwt() ->> 'client_id') is null or user_id = (select auth.uid()));

-- SECURITY DEFINER admin RPCs bypass table RLS. Explicitly reject OAuth-issued
-- tokens so even an administrator cannot use the external AI token to invoke them.
create or replace function public.admin_audit_overview_v1()
returns table(id uuid, action text, target_user_id uuid, target_email text, details jsonb, created_at timestamptz, actor_email text)
language plpgsql
stable
security definer
set search_path to ''
as $function$
begin
  if auth.jwt() ->> 'client_id' is not null then
    raise exception 'external_ai_forbidden' using errcode = '42501';
  end if;
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select l.id, l.action, l.target_user_id, l.target_email, l.details, l.created_at, u.email::text
    from public.admin_audit_log l
    left join auth.users u on u.id = l.actor_user_id
    order by l.created_at desc
    limit 100;
end;
$function$;

create or replace function public.admin_privacy_overview()
returns table(user_id uuid, email text, display_name text, account_created_at timestamptz, email_confirmed_at timestamptz, privacy_acknowledged_at text, privacy_notice_version text, identity_acknowledged_at text, gemini_status text, gemini_updated_at timestamptz, gemini_notice_version text)
language plpgsql
stable
security definer
set search_path to ''
as $function$
begin
  if auth.jwt() ->> 'client_id' is not null then
    raise exception 'external_ai_forbidden' using errcode = '42501';
  end if;
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return query
  select
    u.id,
    u.email::text,
    coalesce(p.display_name, u.raw_user_meta_data ->> 'full_name', '')::text,
    u.created_at,
    u.email_confirmed_at,
    pa.acknowledged_at::text,
    pa.notice_version,
    ia.acknowledged_at::text,
    case
      when c.id is not null and c.granted then 'granted'
      when c.id is not null and not c.granted then 'declined'
      when u.raw_user_meta_data ->> 'gemini_ai_consent_requested' = 'true' then 'pending_record'
      else 'not_recorded'
    end,
    c.created_at,
    c.notice_version
  from auth.users u
  left join public.user_profiles p on p.user_id = u.id
  left join lateral (
    select x.acknowledged_at, x.notice_version
    from public.account_access_acknowledgements x
    where x.user_id = u.id
      and x.purpose = 'privacy_notice'
      and x.notice_version = '2026-12-27-v5'
    order by x.acknowledged_at desc
    limit 1
  ) pa on true
  left join lateral (
    select x.acknowledged_at
    from public.account_access_acknowledgements x
    where x.user_id = u.id
      and x.purpose = 'identity_email_use'
      and x.notice_version = '2026-12-27-v5'
    order by x.acknowledged_at desc
    limit 1
  ) ia on true
  left join lateral (
    select e.id, e.granted, e.created_at, e.notice_version
    from public.privacy_consent_events e
    where e.user_id = u.id and e.purpose = 'gemini_ai'
    order by e.created_at desc
    limit 1
  ) c on true
  order by u.created_at desc;
end;
$function$;

create or replace function public.admin_user_overview_v2()
returns table(user_id uuid, email text, display_name text, account_created_at timestamptz, email_confirmed_at timestamptz, privacy_acknowledged_at text, privacy_notice_version text, identity_acknowledged_at text, gemini_status text, gemini_updated_at timestamptz, gemini_notice_version text, last_sign_in_at timestamptz, banned_until timestamptz)
language plpgsql
stable
security definer
set search_path to ''
as $function$
begin
  if auth.jwt() ->> 'client_id' is not null then
    raise exception 'external_ai_forbidden' using errcode = '42501';
  end if;
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return query
  select
    u.id,
    u.email::text,
    coalesce(p.display_name, u.raw_user_meta_data ->> 'full_name', '')::text,
    u.created_at,
    u.email_confirmed_at,
    pa.acknowledged_at::text,
    pa.notice_version,
    ia.acknowledged_at::text,
    case
      when c.id is not null and c.granted then 'granted'
      when c.id is not null and not c.granted then 'declined'
      when u.raw_user_meta_data ->> 'gemini_ai_consent_requested' = 'true' then 'pending_record'
      else 'not_recorded'
    end,
    c.created_at,
    c.notice_version,
    u.last_sign_in_at,
    u.banned_until
  from auth.users u
  left join public.user_profiles p on p.user_id = u.id
  left join lateral (
    select x.acknowledged_at, x.notice_version
    from public.account_access_acknowledgements x
    where x.user_id = u.id
      and x.purpose = 'privacy_notice'
      and x.notice_version = '2026-12-27-v5'
    order by x.acknowledged_at desc
    limit 1
  ) pa on true
  left join lateral (
    select x.acknowledged_at
    from public.account_access_acknowledgements x
    where x.user_id = u.id
      and x.purpose = 'identity_email_use'
      and x.notice_version = '2026-12-27-v5'
    order by x.acknowledged_at desc
    limit 1
  ) ia on true
  left join lateral (
    select e.id, e.granted, e.created_at, e.notice_version
    from public.privacy_consent_events e
    where e.user_id = u.id and e.purpose = 'gemini_ai'
    order by e.created_at desc
    limit 1
  ) c on true
  order by u.created_at desc;
end;
$function$;

comment on table private.external_ai_client_allowlist is
  'Manual allowlist for external AI OAuth clients. Empty/disabled by default; only own shift_days and user_settings may be read.';


-- Called only after the user explicitly presses the OAuth consent button.
-- It grants this user and this exact OAuth client ID read access to the two
-- approved tables. It cannot approve another user's account or an admin account.
create or replace function public.approve_external_ai_client(p_client_id text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if auth.jwt() ->> 'client_id' is not null then
    raise exception 'oauth_token_cannot_grant_oauth_access' using errcode = '42501';
  end if;
  if coalesce(public.is_admin(), false) then
    raise exception 'administrator_accounts_are_not_supported' using errcode = '42501';
  end if;
  if p_client_id is null or p_client_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    raise exception 'invalid_oauth_client_id' using errcode = '22023';
  end if;

  insert into private.external_ai_client_allowlist
    (client_id, user_id, enabled, read_tables, approved_at, approved_by)
  values
    (p_client_id, auth.uid(), true, array['shift_days', 'user_settings']::text[], now(), auth.uid())
  on conflict (client_id, user_id) do update
    set enabled = true,
        read_tables = array['shift_days', 'user_settings']::text[],
        approved_at = now(),
        approved_by = auth.uid();
end;
$function$;

revoke all on function public.approve_external_ai_client(text) from public, anon;
grant execute on function public.approve_external_ai_client(text) to authenticated;


-- Storage APIs share the same Supabase user JWT. Block OAuth-issued tokens from
-- every authenticated-accessible Storage table, including private backup objects
-- and bucket metadata. Normal app sessions (without client_id) are unaffected.
do $storage_guard$
declare
  t record;
begin
  for t in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'storage'
      and c.relkind in ('r', 'p')
      and c.relrowsecurity
      and (
        has_table_privilege('authenticated', c.oid, 'SELECT')
        or has_table_privilege('authenticated', c.oid, 'INSERT')
        or has_table_privilege('authenticated', c.oid, 'UPDATE')
        or has_table_privilege('authenticated', c.oid, 'DELETE')
      )
  loop
    execute format('drop policy if exists ext_ai_guard_select on storage.%I', t.relname);
    execute format(
      'create policy ext_ai_guard_select on storage.%I as restrictive for select to authenticated using ((auth.jwt() ->> ''client_id'') is null)',
      t.relname
    );

    execute format('drop policy if exists ext_ai_guard_insert on storage.%I', t.relname);
    execute format(
      'create policy ext_ai_guard_insert on storage.%I as restrictive for insert to authenticated with check ((auth.jwt() ->> ''client_id'') is null)',
      t.relname
    );

    execute format('drop policy if exists ext_ai_guard_update on storage.%I', t.relname);
    execute format(
      'create policy ext_ai_guard_update on storage.%I as restrictive for update to authenticated using ((auth.jwt() ->> ''client_id'') is null) with check ((auth.jwt() ->> ''client_id'') is null)',
      t.relname
    );

    execute format('drop policy if exists ext_ai_guard_delete on storage.%I', t.relname);
    execute format(
      'create policy ext_ai_guard_delete on storage.%I as restrictive for delete to authenticated using ((auth.jwt() ->> ''client_id'') is null)',
      t.relname
    );
  end loop;
end;
$storage_guard$;
