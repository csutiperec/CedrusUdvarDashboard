-- Real bin rota. Each duty is one collection: put the bins out the evening
-- before, bring them back in on the day.
--   Sun evening out / Mon in: general waste
--   Tue evening out / Wed in: yellow recycling
--   Wed evening out / Thu in: general waste
delete from public.trash_collection_days;
insert into public.trash_collection_days (iso_weekday, label) values
  (1, 'General waste'),
  (3, 'Yellow recycling'),
  (4, 'General waste');
