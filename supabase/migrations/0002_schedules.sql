-- Depends on 0001_profiles.sql (public.profiles).
-- Schedules: pool and grill slot booking, trash takeout rota.
-- All signed-in residents can see every schedule; residents can only
-- create, change or cancel their own entries.

create extension if not exists btree_gist;

-- ---------------------------------------------------------------------------
-- Amenities (pool, grill) with opening hours, slot length and capacity
-- ---------------------------------------------------------------------------
create table public.amenities (
  id            text primary key,              -- 'pool' | 'grill'
  name          text not null,
  opens_at      time not null,
  closes_at     time not null,
  slot_minutes  int  not null check (slot_minutes between 15 and 480),
  capacity      int  not null check (capacity >= 1), -- parallel bookings per slot
  max_slots_per_day int not null default 1 check (max_slots_per_day >= 1), -- per resident
  check (closes_at > opens_at)
);

-- GUESS: pool is shared (up to 4 households per 1h slot, 2 slots a day each),
-- grill is exclusive (one household per 2h slot, 1 slot a day each).
insert into public.amenities (id, name, opens_at, closes_at, slot_minutes, capacity, max_slots_per_day) values
  ('pool',  'Pool',  '08:00', '21:00', 60,  4, 2),
  ('grill', 'Grill', '10:00', '22:00', 120, 1, 1);

alter table public.amenities enable row level security;
create policy "amenities readable by signed-in users"
  on public.amenities for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------------
create table public.amenity_bookings (
  id          uuid primary key default gen_random_uuid(),
  amenity_id  text not null references public.amenities(id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  guests      int not null default 0 check (guests between 0 and 20),
  note        text check (char_length(note) <= 280),
  created_at  timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index amenity_bookings_amenity_time_idx
  on public.amenity_bookings using gist (amenity_id, tstzrange(starts_at, ends_at));
create index amenity_bookings_user_idx on public.amenity_bookings (user_id);

-- Validate slot alignment, opening hours, length, capacity and double booking.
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

  if new.starts_at < now() then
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

create trigger amenity_bookings_validate
  before insert or update on public.amenity_bookings
  for each row execute function public.validate_amenity_booking();

alter table public.amenity_bookings enable row level security;

create policy "bookings readable by signed-in users"
  on public.amenity_bookings for select to authenticated using (true);
create policy "residents create their own bookings"
  on public.amenity_bookings for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "residents update their own bookings"
  on public.amenity_bookings for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "residents cancel their own bookings"
  on public.amenity_bookings for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Trash takeout rota
-- GUESS: one resident per collection day; residents sign up for open days,
-- can give a day back, and tick it off when done.
-- ---------------------------------------------------------------------------
create table public.trash_duties (
  duty_date     date primary key,
  user_id       uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  completed_at  timestamptz,
  created_at    timestamptz not null default now()
);

create index trash_duties_user_idx on public.trash_duties (user_id);

-- Collection weekdays (ISO: 1 = Monday ... 7 = Sunday). GUESS: Tuesday and Friday.
create table public.trash_collection_days (
  iso_weekday int primary key check (iso_weekday between 1 and 7),
  label       text not null default 'Mixed waste'
);
insert into public.trash_collection_days (iso_weekday, label) values
  (2, 'Mixed waste'),
  (5, 'Recycling');

alter table public.trash_collection_days enable row level security;
create policy "collection days readable by signed-in users"
  on public.trash_collection_days for select to authenticated using (true);

create or replace function public.validate_trash_duty()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.duty_date < (now() at time zone 'Europe/Budapest')::date then
      raise exception 'Cannot sign up for a past day';
    end if;
    if not exists (select 1 from public.trash_collection_days
                   where iso_weekday = extract(isodow from new.duty_date)) then
      raise exception 'Trash is not collected on that day';
    end if;
  elsif new.duty_date <> old.duty_date or new.user_id <> old.user_id then
    raise exception 'Give the day back and sign up again instead';
  end if;
  return new;
end;
$$;

create trigger trash_duties_validate
  before insert or update on public.trash_duties
  for each row execute function public.validate_trash_duty();

alter table public.trash_duties enable row level security;

create policy "trash rota readable by signed-in users"
  on public.trash_duties for select to authenticated using (true);
create policy "residents sign up for a day"
  on public.trash_duties for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "residents mark their own day done"
  on public.trash_duties for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "residents give back their own day"
  on public.trash_duties for delete to authenticated
  using (user_id = (select auth.uid()));
