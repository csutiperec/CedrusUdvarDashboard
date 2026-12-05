-- Pool is booked by the day ("I have friends over on the 12th"), not by the hour.
-- Several households can book the same day (amenities.capacity).
alter table public.amenities drop constraint amenities_slot_minutes_check;
alter table public.amenities add constraint amenities_slot_minutes_check
  check (slot_minutes between 15 and 1440);

update public.amenities
set opens_at = '08:00',
    closes_at = '22:00',
    slot_minutes = 840,        -- 14 hours: the whole opening day
    max_slots_per_day = 1
where id = 'pool';

-- Same validation as 0002, except that today's whole-day booking is allowed
-- after opening time.
create or replace function public.validate_amenity_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  a            public.amenities;
  local_start  timestamp := new.starts_at at time zone 'Europe/Budapest';
  local_end    timestamp := new.ends_at   at time zone 'Europe/Budapest';
  minutes      int;
  day_minutes  int;
  overlapping  int;
begin
  select * into a from public.amenities where id = new.amenity_id;

  -- A whole-day booking can still be made once the day has started;
  -- a time slot can't be booked after it starts.
  if new.ends_at <= now()
     or (new.starts_at < now() and a.slot_minutes < extract(epoch from (a.closes_at - a.opens_at)) / 60) then
    raise exception 'Cannot book a slot in the past';
  end if;

  if local_start::date <> local_end::date and local_end::time <> '00:00' then
    raise exception 'A booking must stay within one day';
  end if;

  if local_start::time < a.opens_at or local_end::time > a.closes_at then
    raise exception '% is open from % to %', a.name, a.opens_at, a.closes_at;
  end if;

  minutes := extract(epoch from (new.ends_at - new.starts_at)) / 60;
  if minutes % a.slot_minutes <> 0
     or (extract(epoch from (local_start::time - a.opens_at)) / 60)::int % a.slot_minutes <> 0 then
    raise exception 'Bookings must follow the % minute slots', a.slot_minutes;
  end if;

  -- Serialize concurrent bookings for the same amenity.
  perform pg_advisory_xact_lock(hashtext('amenity_booking:' || new.amenity_id));

  select coalesce(sum(extract(epoch from (b.ends_at - b.starts_at)) / 60), 0)::int
    into day_minutes
  from public.amenity_bookings b
  where b.amenity_id = new.amenity_id
    and b.user_id = new.user_id
    and b.id <> new.id
    and (b.starts_at at time zone 'Europe/Budapest')::date = local_start::date;

  if (day_minutes + minutes) / a.slot_minutes > a.max_slots_per_day then
    raise exception 'You can book at most % % slot(s) a day', a.max_slots_per_day, a.name;
  end if;

  if exists (
    select 1 from public.amenity_bookings b
    where b.amenity_id = new.amenity_id
      and b.user_id = new.user_id
      and b.id <> new.id
      and tstzrange(b.starts_at, b.ends_at) && tstzrange(new.starts_at, new.ends_at)
  ) then
    raise exception 'You already have a booking at this time';
  end if;

  select count(*) into overlapping
  from public.amenity_bookings b
  where b.amenity_id = new.amenity_id
    and b.id <> new.id
    and tstzrange(b.starts_at, b.ends_at) && tstzrange(new.starts_at, new.ends_at);

  if overlapping >= a.capacity then
    raise exception 'This slot is fully booked';
  end if;

  return new;
end;
$$;
