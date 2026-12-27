-- Prevent duplicate shift rows for the same user and work date.
-- Existing rows were checked: no duplicate (user_id, work_date) pairs exist.
create unique index if not exists shift_days_user_work_date_uidx
  on public.shift_days (user_id, work_date);

-- New accounts should default to the user's current salary period: day 1 through month end.
alter table public.user_settings
  alter column payroll_start_day set default 1;
