-- Atomic refresh-token rotation prevents concurrent refresh requests from
-- issuing multiple valid descendants of one refresh-token family.
create or replace function public.external_ai_rotate_refresh_token(
  p_old_hash text,
  p_client_id text,
  p_access_hash text,
  p_refresh_hash text,
  p_access_expires_at timestamptz,
  p_refresh_expires_at timestamptz
) returns table(user_id uuid, family_id uuid, outcome text)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_token public.external_ai_oauth_tokens%rowtype;
  now_at timestamptz := clock_timestamp();
begin
  select * into current_token
  from public.external_ai_oauth_tokens
  where token_hash = p_old_hash
    and token_type = 'refresh'
    and client_id = p_client_id
  for update;

  if not found then
    return query select null::uuid, null::uuid, 'missing'::text;
    return;
  end if;

  if current_token.revoked_at is not null then
    update public.external_ai_oauth_tokens as t
      set revoked_at = coalesce(t.revoked_at, now_at)
      where t.family_id = current_token.family_id
        and t.client_id = current_token.client_id
        and t.revoked_at is null;
    return query select current_token.user_id, current_token.family_id, 'replay'::text;
    return;
  end if;

  if current_token.expires_at <= now_at then
    return query select current_token.user_id, current_token.family_id, 'expired'::text;
    return;
  end if;

  update public.external_ai_oauth_tokens
    set revoked_at = now_at, replaced_by_hash = p_refresh_hash
    where token_hash = p_old_hash;

  insert into public.external_ai_oauth_tokens(
    token_hash, token_type, client_id, user_id, family_id, scope, expires_at
  ) values
    (p_access_hash, 'access', current_token.client_id, current_token.user_id,
     current_token.family_id, current_token.scope, p_access_expires_at),
    (p_refresh_hash, 'refresh', current_token.client_id, current_token.user_id,
     current_token.family_id, current_token.scope, p_refresh_expires_at);

  return query select current_token.user_id, current_token.family_id, 'rotated'::text;
end;
$function$;

revoke all on function public.external_ai_rotate_refresh_token(text,text,text,text,timestamptz,timestamptz) from public, anon, authenticated;
grant execute on function public.external_ai_rotate_refresh_token(text,text,text,text,timestamptz,timestamptz) to service_role;
