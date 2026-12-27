create table if not exists public.record_change_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entity_type text not null check (entity_type in ('shift_days','planned_leaves','income_expense_entries','user_settings','work_rule_profiles','notification_prefs')),
  entity_id uuid,
  event_type text not null check (event_type in ('INSERT','UPDATE','DELETE')),
  event_date date,
  before_data jsonb,
  after_data jsonb,
  changed_at timestamptz not null default now()
);
create index if not exists record_change_history_user_changed_idx on public.record_change_history (user_id, changed_at desc);
alter table public.record_change_history enable row level security;
grant select, insert on public.record_change_history to authenticated;
drop policy if exists "Users can read own record history" on public.record_change_history;
create policy "Users can read own record history" on public.record_change_history for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can insert own record history" on public.record_change_history;
create policy "Users can insert own record history" on public.record_change_history for insert to authenticated with check ((select auth.uid()) = user_id);
create or replace function public.capture_record_change()
returns trigger language plpgsql security invoker set search_path = public, pg_temp as $$
declare old_row jsonb; new_row jsonb; owner_id uuid; row_id uuid; row_date date;
begin
  if tg_op <> 'INSERT' then old_row := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then new_row := to_jsonb(new); end if;
  owner_id := coalesce(nullif(new_row->>'user_id','')::uuid, nullif(old_row->>'user_id','')::uuid);
  row_id := coalesce(nullif(new_row->>'id','')::uuid, nullif(old_row->>'id','')::uuid);
  row_date := coalesce(nullif(new_row->>'work_date','')::date, nullif(new_row->>'entry_date','')::date, nullif(new_row->>'start_date','')::date, nullif(new_row->>'cycle_anchor_date','')::date, nullif(old_row->>'work_date','')::date, nullif(old_row->>'entry_date','')::date, nullif(old_row->>'start_date','')::date, nullif(old_row->>'cycle_anchor_date','')::date);
  if owner_id is not null then
    insert into public.record_change_history(user_id,entity_type,entity_id,event_type,event_date,before_data,after_data)
    values(owner_id,tg_table_name,row_id,tg_op,row_date,old_row,new_row);
  end if;
  if tg_op = 'DELETE' then return old; else return new; end if;
end; $$;
drop trigger if exists capture_shift_days_change on public.shift_days;
create trigger capture_shift_days_change after insert or update or delete on public.shift_days for each row execute function public.capture_record_change();
drop trigger if exists capture_planned_leaves_change on public.planned_leaves;
create trigger capture_planned_leaves_change after insert or update or delete on public.planned_leaves for each row execute function public.capture_record_change();
drop trigger if exists capture_income_expense_change on public.income_expense_entries;
create trigger capture_income_expense_change after insert or update or delete on public.income_expense_entries for each row execute function public.capture_record_change();
drop trigger if exists capture_user_settings_change on public.user_settings;
create trigger capture_user_settings_change after insert or update or delete on public.user_settings for each row execute function public.capture_record_change();
drop trigger if exists capture_work_rule_profiles_change on public.work_rule_profiles;
create trigger capture_work_rule_profiles_change after insert or update or delete on public.work_rule_profiles for each row execute function public.capture_record_change();
drop trigger if exists capture_notification_prefs_change on public.notification_prefs;
create trigger capture_notification_prefs_change after insert or update or delete on public.notification_prefs for each row execute function public.capture_record_change();
