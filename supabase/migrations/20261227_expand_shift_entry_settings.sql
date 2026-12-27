-- Expand editable shift settings without changing existing user records.
-- Add optional extra-shift time range fields; existing rows remain NULL.
alter table public.user_settings
  drop constraint if exists user_settings_payroll_start_day_check;
alter table public.user_settings
  add constraint user_settings_payroll_start_day_check
  check (payroll_start_day >= 1 and payroll_start_day <= 31);

alter table public.user_settings
  drop constraint if exists user_settings_cycle_anchor_shift_check;
alter table public.user_settings
  add constraint user_settings_cycle_anchor_shift_check
  check (cycle_anchor_shift >= 0 and cycle_anchor_shift <= 30);

alter table public.shift_days
  add column if not exists extra_shift_start_time time,
  add column if not exists extra_shift_end_time time;
