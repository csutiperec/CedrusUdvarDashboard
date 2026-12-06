-- Lets a resident delete their own account from Settings (needed for
-- Facebook's data deletion requirement).
--
-- Deleting the auth user cascades: profiles -> amenity_bookings,
-- trash_duties, community_tasks they created, point_awards they received and
-- problem_reports they filed are deleted; tasks they claimed or verified and
-- points they awarded to others keep existing without their name (set null).
-- Problem photos are removed from storage by the app before this runs, since
-- storage objects can't be deleted with SQL.

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = me;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
