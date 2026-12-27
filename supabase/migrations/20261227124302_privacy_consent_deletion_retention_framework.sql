create table if not exists public.privacy_consent_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose text not null check (purpose in ('gemini_ai','marketing')),
  granted boolean not null,
  notice_version text not null default '2026-12-27-v3',
  source text not null default 'settings' check (source in ('signup','settings','migration')),
  created_at timestamptz not null default now()
);
create index if not exists privacy_consent_events_user_purpose_created_idx on public.privacy_consent_events(user_id,purpose,created_at desc);
alter table public.privacy_consent_events enable row level security;
revoke all on public.privacy_consent_events from anon, authenticated;
grant select on public.privacy_consent_events to authenticated;
drop policy if exists privacy_consent_events_select_own on public.privacy_consent_events;
create policy privacy_consent_events_select_own on public.privacy_consent_events for select to authenticated using (auth.uid() = user_id);

create or replace function public.record_privacy_consent(p_purpose text,p_granted boolean,p_notice_version text default '2026-12-27-v3',p_source text default 'settings')
returns uuid language plpgsql security definer set search_path = public, auth as $$
declare v_id uuid;
begin
 if auth.uid() is null then raise exception 'Oturum gerekli'; end if;
 if p_purpose not in ('gemini_ai','marketing') then raise exception 'Geçersiz izin amacı'; end if;
 if p_source not in ('signup','settings','migration') then raise exception 'Geçersiz kaynak'; end if;
 insert into public.privacy_consent_events(user_id,purpose,granted,notice_version,source)
 values(auth.uid(),p_purpose,p_granted,left(coalesce(p_notice_version,'2026-12-27-v3'),40),p_source) returning id into v_id;
 return v_id;
end; $$;
revoke all on function public.record_privacy_consent(text,boolean,text,text) from public, anon;
grant execute on function public.record_privacy_consent(text,boolean,text,text) to authenticated;

create table if not exists public.data_deletion_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 request_type text not null default 'account_and_personal_data' check (request_type in ('account_and_personal_data','specific_data')),
 details text null check (char_length(coalesce(details,'')) <= 1000),
 status text not null default 'received' check (status in ('received','reviewing','partially_completed','completed','rejected')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), completed_at timestamptz null,
 admin_note text null check (char_length(coalesce(admin_note,'')) <= 2000)
);
create index if not exists data_deletion_requests_user_created_idx on public.data_deletion_requests(user_id,created_at desc);
alter table public.data_deletion_requests enable row level security;
revoke all on public.data_deletion_requests from anon, authenticated;
grant select, insert on public.data_deletion_requests to authenticated;
drop policy if exists data_deletion_requests_select_own on public.data_deletion_requests;
create policy data_deletion_requests_select_own on public.data_deletion_requests for select to authenticated using (auth.uid() = user_id);
drop policy if exists data_deletion_requests_insert_own on public.data_deletion_requests;
create policy data_deletion_requests_insert_own on public.data_deletion_requests for insert to authenticated with check (auth.uid() = user_id and status = 'received' and admin_note is null and completed_at is null);

create table if not exists public.data_retention_rules (
 category text primary key, retention_description text not null, retention_days integer null check (retention_days is null or retention_days > 0),
 legal_review_required boolean not null default true, updated_at timestamptz not null default now()
);
alter table public.data_retention_rules enable row level security;
revoke all on public.data_retention_rules from anon, authenticated;
insert into public.data_retention_rules(category,retention_description,retention_days,legal_review_required) values
 ('account_security','Hesap ve güvenlik kayıtları: amaç ve güvenlik ihtiyacı sona erene kadar; yasal zorunluluklar ayrıca değerlendirilir.',null,true),
 ('shift_and_leave','Mesai, vardiya ve izin kayıtları: iş ilişkisi, olası uyuşmazlık ve ilgili yasal saklama süreleri değerlendirilerek belirlenir.',null,true),
 ('payroll_and_finance','Ücret, hakediş ve gelir-gider kayıtları: ilgili mali/iş hukuku yükümlülükleri ve zamanaşımı sürelerine göre belirlenir.',null,true),
 ('support_and_ai','Destek ve yapay zekâ etkileşimleri: hizmet amacı için gerekli asgari süre; sağlayıcı saklama şartları ayrıca incelenir.',null,true),
 ('technical_logs','Teknik erişim ve güvenlik logları: en fazla 365 gün hedefi; gereklilik ve mevzuat kontrolüyle uygulanır.',365,true)
on conflict(category) do update set retention_description=excluded.retention_description,retention_days=excluded.retention_days,legal_review_required=excluded.legal_review_required,updated_at=now();
