-- Putting the bins out and bringing them in are separate sign-ups.
-- duty_date stays the collection day; task 'out' is done the evening before,
-- task 'in' on the day itself.
alter table public.trash_duties
  add column task text not null default 'in' check (task in ('out', 'in'));

alter table public.trash_duties drop constraint trash_duties_pkey;
alter table public.trash_duties add primary key (duty_date, task);

-- Existing sign-ups covered both jobs: give each one an 'out' twin
-- (skipping the validation trigger, which refuses past dates).
alter table public.trash_duties disable trigger trash_duties_validate;
insert into public.trash_duties (duty_date, task, user_id, completed_at, created_at)
select duty_date, 'out', user_id, completed_at, created_at from public.trash_duties;
alter table public.trash_duties enable trigger trash_duties_validate;
alter table public.trash_duties alter column task drop default;

create or replace function public.validate_trash_duty()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  today date := (now() at time zone 'Europe/Budapest')::date;
begin
  if tg_op = 'INSERT' then
    if (new.task = 'in' and new.duty_date < today)
       or (new.task = 'out' and new.duty_date - 1 < today) then
      raise exception 'Cannot sign up for a past day';
    end if;
    if not exists (select 1 from public.trash_collection_days
                   where iso_weekday = extract(isodow from new.duty_date)) then
      raise exception 'Trash is not collected on that day';
    end if;
  elsif new.duty_date <> old.duty_date or new.user_id <> old.user_id or new.task <> old.task then
    raise exception 'Give the day back and sign up again instead';
  end if;
  return new;
end;
$$;
