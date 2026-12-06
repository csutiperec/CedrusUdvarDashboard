-- Each trash job (putting the bins out, bringing them in) earns 5 points
-- when the resident ticks it off. Unticking it takes the points back.
alter table public.point_awards
  add column trash_duty_date date,
  add column trash_task text check (trash_task in ('out', 'in')),
  add constraint point_awards_trash_unique unique (trash_duty_date, trash_task);

create or replace function public.award_trash_points()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  job_day date;
  label   text;
begin
  if tg_op = 'UPDATE' and new.completed_at is not null and old.completed_at is null then
    job_day := case when new.task = 'out' then new.duty_date - 1 else new.duty_date end;
    if job_day > (now() at time zone 'Europe/Budapest')::date then
      raise exception 'You can tick this off on the day you do it';
    end if;
    select c.label into label from public.trash_collection_days c
      where c.iso_weekday = extract(isodow from new.duty_date);
    insert into public.point_awards (user_id, points, reason, trash_duty_date, trash_task)
    values (
      new.user_id, 5,
      case when new.task = 'out' then 'Put out the bins' else 'Brought in the bins' end
        || coalesce(' (' || label || ')', ''),
      new.duty_date, new.task
    )
    on conflict (trash_duty_date, trash_task) do nothing;
  elsif (tg_op = 'UPDATE' and new.completed_at is null and old.completed_at is not null)
     or tg_op = 'DELETE' then
    delete from public.point_awards
      where trash_duty_date = old.duty_date and trash_task = old.task;
  end if;
  return coalesce(new, old);
end;
$$;

create trigger trash_duties_points
  after update or delete on public.trash_duties
  for each row execute function public.award_trash_points();

-- Jobs already ticked off get their points too.
insert into public.point_awards (user_id, points, reason, trash_duty_date, trash_task)
select d.user_id, 5,
       case when d.task = 'out' then 'Put out the bins' else 'Brought in the bins' end,
       d.duty_date, d.task
from public.trash_duties d
where d.completed_at is not null
on conflict (trash_duty_date, trash_task) do nothing;
