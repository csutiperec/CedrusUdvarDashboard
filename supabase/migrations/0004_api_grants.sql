-- Table privileges for the Data API roles.
--
-- Newer Supabase projects no longer grant SELECT/INSERT/UPDATE/DELETE on new
-- public tables to anon/authenticated automatically, so without these grants
-- every query from the app fails with "permission denied for table ...".
-- Row level security policies (0001-0003) still decide which rows each user
-- can see or change; these grants only open the tables to the policies.

-- Server-side role: full access (bypasses RLS anyway).
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Signed-in residents: read everything the policies allow.
grant select on
  public.profiles,
  public.amenities,
  public.amenity_bookings,
  public.trash_collection_days,
  public.trash_duties,
  public.community_tasks,
  public.point_awards,
  public.problem_reports,
  public.problem_votes,
  public.leaderboard
to authenticated;

-- Writes, matching the insert/update/delete policies.
grant insert, update, delete on public.amenity_bookings to authenticated;
grant insert, update, delete on public.trash_duties to authenticated;
grant insert on public.community_tasks to authenticated;
grant insert, delete on public.problem_reports to authenticated;
grant insert, delete on public.problem_votes to authenticated;

-- Profiles: only the editable columns (same as 0003).
grant update (full_name, avatar_url, updated_at) on public.profiles to authenticated;

grant usage, select on all sequences in schema public to authenticated;
