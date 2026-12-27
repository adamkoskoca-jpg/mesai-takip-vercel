create or replace function public.capture_record_change()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $function$
declare old_row jsonb; new_row jsonb; owner_id uuid; row_id uuid; row_date date;
begin
  if tg_op <> 'INSERT' then old_row := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then new_row := to_jsonb(new); end if;
  if tg_table_name = 'planned_leaves' then
    if old_row is not null then old_row := old_row - 'note'; end if;
    if new_row is not null then new_row := new_row - 'note'; end if;
  end if;
  owner_id := coalesce(nullif(new_row->>'user_id','')::uuid, nullif(old_row->>'user_id','')::uuid);
  row_id := coalesce(nullif(new_row->>'id','')::uuid, nullif(old_row->>'id','')::uuid);
  row_date := coalesce(nullif(new_row->>'work_date','')::date, nullif(new_row->>'entry_date','')::date, nullif(new_row->>'start_date','')::date, nullif(new_row->>'cycle_anchor_date','')::date, nullif(old_row->>'work_date','')::date, nullif(old_row->>'entry_date','')::date, nullif(old_row->>'start_date','')::date, nullif(old_row->>'cycle_anchor_date','')::date);
  if owner_id is not null then
    insert into public.record_change_history(user_id,entity_type,entity_id,event_type,event_date,before_data,after_data)
    values(owner_id,tg_table_name,row_id,tg_op,row_date,old_row,new_row);
  end if;
  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$function$;
