-- TEST BRANCH ONLY. Review and run in an isolated database first.
-- Existing shift_days rows only. Not a migration for the live database.
begin;
create schema if not exists ai_undo_test;
revoke all on schema ai_undo_test from public;
grant usage on schema ai_undo_test to service_role;
create table if not exists ai_undo_test.attendance_actions (
  action_id uuid primary key,
  user_id uuid not null,
  row_id uuid not null,
  before_value boolean,
  after_row jsonb not null,
  undone_at timestamptz
);
revoke all on ai_undo_test.attendance_actions from public;
grant select, insert, update on ai_undo_test.attendance_actions to service_role;

-- Called after the existing confirm handler claims the pending action.
-- The action payload is read from the database, never supplied by the client.
create or replace function public.ai_apply_attendance(p_action uuid, p_user uuid)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  a public.ai_pending_actions%rowtype;
  s public.shift_days%rowtype;
  result_row jsonb;
  target boolean;
begin
  select * into a from public.ai_pending_actions
    where id=p_action and user_id=p_user and status='executing' for update;
  if not found then raise exception 'Action not found'; end if;
  if a.action->>'type' is distinct from 'attendance_update'
     or jsonb_typeof(a.action->'payload'->'attended') is distinct from 'boolean' then
    raise exception 'Invalid action';
  end if;
  target := (a.action->'payload'->>'attended')::boolean;
  select * into s from public.shift_days
    where user_id=p_user and work_date=(a.action->'payload'->>'work_date')::date
    for update;
  if not found then raise exception 'Existing shift required'; end if;
  update public.shift_days set attended=target where id=s.id and user_id=p_user;
  select to_jsonb(t) into result_row from public.shift_days t
    where t.id=s.id and t.user_id=p_user;
  insert into ai_undo_test.attendance_actions
    (action_id,user_id,row_id,before_value,after_row)
    values (p_action,p_user,s.id,s.attended,result_row);
  update public.ai_pending_actions set status='completed',completed_at=now()
    where id=p_action and user_id=p_user and status='executing';
end;
$$;

create or replace function public.ai_undo_attendance(p_action uuid, p_user uuid)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  h ai_undo_test.attendance_actions%rowtype;
  current_row jsonb;
begin
  select * into h from ai_undo_test.attendance_actions
    where action_id=p_action and user_id=p_user for update;
  if not found then raise exception 'Action not found'; end if;
  if h.undone_at is not null then raise exception 'Already undone'; end if;
  select to_jsonb(t) into current_row from public.shift_days t
    where t.id=h.row_id and t.user_id=p_user for update;
  if not found or current_row is distinct from h.after_row then
    raise exception 'Record changed since action';
  end if;
  update public.shift_days set attended=h.before_value
    where id=h.row_id and user_id=p_user;
  update ai_undo_test.attendance_actions set undone_at=now()
    where action_id=p_action and user_id=p_user;
end;
$$;
revoke all on function public.ai_apply_attendance(uuid,uuid) from public, anon, authenticated;
revoke all on function public.ai_undo_attendance(uuid,uuid) from public, anon, authenticated;
grant execute on function public.ai_apply_attendance(uuid,uuid) to service_role;
grant execute on function public.ai_undo_attendance(uuid,uuid) to service_role;
commit;
