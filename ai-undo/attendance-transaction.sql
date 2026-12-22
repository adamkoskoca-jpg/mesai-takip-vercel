-- Draft for an isolated test database only. Not deployed.
-- Requires existing public.shift_days with id, user_id and attended.
-- Integrate only after checking actual schema and permissions.
-- The caller must supply the authenticated user's id from the server.
create schema if not exists ai_undo_test;
revoke all on schema ai_undo_test from public;
create table if not exists ai_undo_test.attendance_history (
  action_id uuid primary key,
  user_id uuid not null,
  row_id uuid not null,
  before_value boolean,
  after_value boolean not null,
  undone boolean not null default false
);
revoke all on ai_undo_test.attendance_history from public;

-- Both functions must be called in a single database transaction per operation.
-- Existing rows only; creation/deletion and other action types are not covered.
create or replace function ai_undo_test.apply_attendance(
  p_action uuid, p_user uuid, p_row uuid, p_value boolean
) returns void language plpgsql security invoker as $$
declare old_value boolean;
begin
  select attended into old_value from public.shift_days
    where id=p_row and user_id=p_user for update;
  if not found then raise exception 'Record not found'; end if;
  insert into ai_undo_test.attendance_history
    (action_id,user_id,row_id,before_value,after_value)
    values (p_action,p_user,p_row,old_value,p_value);
  update public.shift_days set attended=p_value
    where id=p_row and user_id=p_user;
end;
$$;

create or replace function ai_undo_test.undo_attendance(
  p_action uuid, p_user uuid
) returns void language plpgsql security invoker as $$
declare h ai_undo_test.attendance_history%rowtype; current_value boolean;
begin
  select * into h from ai_undo_test.attendance_history
    where action_id=p_action and user_id=p_user for update;
  if not found then raise exception 'Action not found'; end if;
  if h.undone then raise exception 'Already undone'; end if;
  select attended into current_value from public.shift_days
    where id=h.row_id and user_id=p_user for update;
  if not found then raise exception 'Record not found'; end if;
  if current_value is distinct from h.after_value then
    raise exception 'Record changed since action';
  end if;
  update public.shift_days set attended=h.before_value
    where id=h.row_id and user_id=p_user;
  update ai_undo_test.attendance_history set undone=true
    where action_id=p_action and user_id=p_user;
end;
$$;
revoke all on function ai_undo_test.apply_attendance(uuid,uuid,uuid,boolean) from public;
revoke all on function ai_undo_test.undo_attendance(uuid,uuid) from public;
-- No grants or API exposure are included. A test harness must call these
-- with a suitably privileged database role. Do not apply to production.
-- Limitation: comparison detects changes to attended only, not intervening
-- changes that restore the same value. A revision token is needed for that.
