create or replace function public.sync_shift_reminder_day()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  planned_shift boolean;
begin
  if tg_op in ('UPDATE', 'DELETE') then
    if tg_op = 'DELETE'
       or old.user_id is distinct from new.user_id
       or old.work_date is distinct from new.work_date
       or (
         coalesce(old.shift_type, 'off') not in ('day', 'night')
         and coalesce(old.extra_shift_type, '') not in ('day', 'night')
       ) then
      delete from public.shift_reminder_days
      where user_id = old.user_id and work_date = old.work_date;
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;

  planned_shift :=
    coalesce(new.shift_type, 'off') in ('day', 'night')
    or coalesce(new.extra_shift_type, '') in ('day', 'night');

  if planned_shift
     and new.work_date >= (timezone('Europe/Istanbul', now()))::date then
    insert into public.shift_reminder_days (user_id, work_date, notified_at)
    values (new.user_id, new.work_date, null)
    on conflict (user_id, work_date) do nothing;
  else
    delete from public.shift_reminder_days
    where user_id = new.user_id and work_date = new.work_date;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_sync_shift_reminder_day on public.shift_days;
create trigger trg_sync_shift_reminder_day
after insert or update or delete on public.shift_days
for each row execute function public.sync_shift_reminder_day();

insert into public.shift_reminder_days (user_id, work_date, notified_at)
select user_id, work_date, null
from public.shift_days
where work_date >= (timezone('Europe/Istanbul', now()))::date
  and (shift_type in ('day', 'night') or extra_shift_type in ('day', 'night'))
on conflict (user_id, work_date) do nothing;
