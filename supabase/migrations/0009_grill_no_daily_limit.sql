-- Grill: no daily limit per resident (Peter, 2026-12-06). Still one household
-- per slot (capacity 1). The booking trigger counts slots per day against
-- max_slots_per_day, so set it to the number of slots in a day.
update public.amenities
set max_slots_per_day = (extract(epoch from (closes_at - opens_at)) / 60 / slot_minutes)::int
where id = 'grill';
