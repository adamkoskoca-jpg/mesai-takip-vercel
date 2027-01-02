-- Opaque OAuth broker for external AI clients.
-- All tables are server-side only. No Supabase user JWT is issued to the external client.
create table if not exists public.external_ai_oauth_clients (
  client_id text primary key,
  client_name text not null,
  redirect_uris text[] not null,
  grant_types text[] not null default array['authorization_code','refresh_token']::text[],
  response_types text[] not null default array['code']::text[],
  token_endpoint_auth_method text not null default 'none',
  created_at timestamptz not null default now(),
  disabled_at timestamptz
);

create table if not exists public.external_ai_oauth_requests (
  request_id uuid primary key default gen_random_uuid(),
  client_id text not null references public.external_ai_oauth_clients(client_id) on delete cascade,
  redirect_uri text not null,
  state text not null,
  code_challenge text not null,
  code_challenge_method text not null check (code_challenge_method = 'S256'),
  scope text not null default 'mesai:read' check (scope = 'mesai:read'),
  status text not null default 'pending' check (status in ('pending','approved','denied','expired')),
  user_id uuid references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.external_ai_oauth_codes (
  code_hash text primary key,
  client_id text not null references public.external_ai_oauth_clients(client_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  redirect_uri text not null,
  code_challenge text not null,
  scope text not null check (scope = 'mesai:read'),
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.external_ai_oauth_tokens (
  token_hash text primary key,
  token_type text not null check (token_type in ('access','refresh')),
  client_id text not null references public.external_ai_oauth_clients(client_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  family_id uuid not null,
  scope text not null check (scope = 'mesai:read'),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  replaced_by_hash text,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create index if not exists external_ai_requests_expiry_idx on public.external_ai_oauth_requests(expires_at);
create index if not exists external_ai_codes_expiry_idx on public.external_ai_oauth_codes(expires_at);
create index if not exists external_ai_tokens_family_idx on public.external_ai_oauth_tokens(family_id);
create index if not exists external_ai_tokens_user_idx on public.external_ai_oauth_tokens(user_id,client_id);

alter table public.external_ai_oauth_clients enable row level security;
alter table public.external_ai_oauth_requests enable row level security;
alter table public.external_ai_oauth_codes enable row level security;
alter table public.external_ai_oauth_tokens enable row level security;

revoke all on public.external_ai_oauth_clients from anon, authenticated;
revoke all on public.external_ai_oauth_requests from anon, authenticated;
revoke all on public.external_ai_oauth_codes from anon, authenticated;
revoke all on public.external_ai_oauth_tokens from anon, authenticated;
grant all on public.external_ai_oauth_clients to service_role;
grant all on public.external_ai_oauth_requests to service_role;
grant all on public.external_ai_oauth_codes to service_role;
grant all on public.external_ai_oauth_tokens to service_role;

comment on table public.external_ai_oauth_clients is 'Dynamic OAuth clients for Mesai Takip external AI; service-role only.';
comment on table public.external_ai_oauth_tokens is 'Hashed opaque access/refresh tokens; never stores raw bearer credentials.';
