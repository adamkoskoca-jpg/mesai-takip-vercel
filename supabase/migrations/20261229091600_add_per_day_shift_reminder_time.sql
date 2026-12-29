alter table public.shift_reminder_days
  add column if not exists reminder_time time without time zone not null default time '09:00';

create index if not exists shift_reminder_days_due_idx
  on public.shift_reminder_days (work_date, reminder_time)
  where notified_at is null;
