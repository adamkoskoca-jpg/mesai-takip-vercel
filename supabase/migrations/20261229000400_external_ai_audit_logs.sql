create table if not exists public.external_ai_audit_logs (
  id bigint generated always as identity primary key,
  client_id text,
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  outcome text not null check (outcome in ('success','denied','error')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists external_ai_audit_logs_created_idx on public.external_ai_audit_logs(created_at desc);
create index if not exists external_ai_audit_logs_user_idx on public.external_ai_audit_logs(user_id,created_at desc);
alter table public.external_ai_audit_logs enable row level security;
revoke all on public.external_ai_audit_logs from anon, authenticated;
grant all on public.external_ai_audit_logs to service_role;
comment on table public.external_ai_audit_logs is 'Metadata-only audit trail for external AI OAuth and MCP actions. Never store bearer tokens or shift payloads.';

grant usage, select on sequence public.external_ai_audit_logs_id_seq to service_role;
