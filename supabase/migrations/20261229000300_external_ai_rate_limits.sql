-- Persistent per-route rate limits. Only the server-side broker service role may call this.
create table if not exists public.external_ai_rate_limits (
  bucket_key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count >= 0)
);
alter table public.external_ai_rate_limits enable row level security;
revoke all on public.external_ai_rate_limits from anon, authenticated;
grant all on public.external_ai_rate_limits to service_role;

create or replace function public.external_ai_consume_rate_limit(
  p_bucket_key text, p_limit integer, p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_row public.external_ai_rate_limits%rowtype;
  now_at timestamptz := clock_timestamp();
begin
  if p_limit < 1 or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'invalid_rate_limit_parameters';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_bucket_key, 0));
  select * into current_row from public.external_ai_rate_limits
    where bucket_key = p_bucket_key for update;
  if not found or current_row.window_started_at + make_interval(secs => p_window_seconds) <= now_at then
    insert into public.external_ai_rate_limits(bucket_key,window_started_at,request_count)
      values(p_bucket_key,now_at,1)
      on conflict(bucket_key) do update set window_started_at=excluded.window_started_at,request_count=1;
    return true;
  end if;
  if current_row.request_count >= p_limit then return false; end if;
  update public.external_ai_rate_limits set request_count=request_count+1 where bucket_key=p_bucket_key;
  return true;
end;
$function$;
revoke all on function public.external_ai_consume_rate_limit(text,integer,integer) from public, anon, authenticated;
grant execute on function public.external_ai_consume_rate_limit(text,integer,integer) to service_role;
