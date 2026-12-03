-- Depends on 0001_profiles.sql (public.profiles). Independent of 0002_schedules.sql.
-- Community: tasks that earn points, a points ledger + leaderboard, and problem reports.
--
-- Rules (defaults, easy to change):
--   * Any resident can post a task worth 1-50 points.
--   * Another resident claims it, does it and marks it done.
--   * The person who posted it (or an admin) confirms; only then are points awarded.
--     Nobody can confirm their own work, so points can't be self-awarded.
--   * Any resident can report a problem, optionally with a photo.
--     The reporter or an admin moves it to "in progress" / "resolved".
--   * Admins are set by hand:  update public.profiles set is_admin = true where id = '<uuid>';
--
-- All state changes to tasks and problem status go through the functions below,
-- so the rules live in the database and can't be bypassed from the browser.

-- ---------------------------------------------------------------------------
-- Admin flag (residents must not be able to set it themselves)
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists is_admin boolean not null default false;

revoke update on public.profiles from anon, authenticated;
grant update (full_name, avatar_url, updated_at) on public.profiles to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select is_admin from public.profiles where id = (select auth.uid())), false);
$$;

-- ---------------------------------------------------------------------------
-- Community tasks
-- ---------------------------------------------------------------------------
create type public.task_status as enum ('open', 'claimed', 'submitted', 'done', 'cancelled');

create table public.community_tasks (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(title) between 3 and 120),
  description     text check (char_length(description) <= 2000),
  points          int  not null check (points between 1 and 50),
  due_date        date,
  status          public.task_status not null default 'open',
  created_by      uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  claimed_by      uuid references public.profiles (id) on delete set null,
  claimed_at      timestamptz,
  submitted_at    timestamptz,
  completion_note text check (char_length(completion_note) <= 500),
  verified_by     uuid references public.profiles (id) on delete set null,
  verified_at     timestamptz,
  created_at      timestamptz not null default now()
);

create index community_tasks_status_idx on public.community_tasks (status, created_at desc);
create index community_tasks_claimed_by_idx on public.community_tasks (claimed_by);
create index community_tasks_created_by_idx on public.community_tasks (created_by);

alter table public.community_tasks enable row level security;

create policy "tasks readable by signed-in users"
  on public.community_tasks for select to authenticated using (true);

create policy "residents post their own tasks"
  on public.community_tasks for insert to authenticated
  with check (created_by = (select auth.uid()));

-- New tasks always start open, whatever the client sent.
create or replace function public.reset_new_task()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.status := 'open';
  new.claimed_by := null;
  new.claimed_at := null;
  new.submitted_at := null;
  new.completion_note := null;
  new.verified_by := null;
  new.verified_at := null;
  new.created_at := now();
  return new;
end;
$$;

create trigger community_tasks_reset_new
  before insert on public.community_tasks
  for each row execute function public.reset_new_task();

-- ---------------------------------------------------------------------------
-- Points ledger (written only by the functions below)
-- ---------------------------------------------------------------------------
create table public.point_awards (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  points      int  not null check (points <> 0),
  reason      text not null check (char_length(reason) <= 200),
  task_id     uuid unique references public.community_tasks (id) on delete set null,
  awarded_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

create index point_awards_user_idx on public.point_awards (user_id, created_at);

alter table public.point_awards enable row level security;

create policy "points readable by signed-in users"
  on public.point_awards for select to authenticated using (true);

-- Leaderboard: one row per resident. Month boundaries follow Budapest time.
create or replace view public.leaderboard
with (security_invoker = true) as
select
  p.id as user_id,
  p.full_name,
  p.avatar_url,
  coalesce(sum(a.points), 0)::int as total_points,
  coalesce(sum(a.points) filter (
    where a.created_at >= (date_trunc('month', now() at time zone 'Europe/Budapest') at time zone 'Europe/Budapest')
  ), 0)::int as month_points,
  count(a.task_id)::int as tasks_done
from public.profiles p
left join public.point_awards a on a.user_id = p.id
group by p.id, p.full_name, p.avatar_url;

grant select on public.leaderboard to authenticated;

-- ---------------------------------------------------------------------------
-- Task workflow
-- ---------------------------------------------------------------------------
create or replace function public.claim_task(task_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  t  public.community_tasks;
begin
  select * into t from public.community_tasks where id = task_id for update;
  if not found then raise exception 'Task not found'; end if;
  if t.status <> 'open' then raise exception 'Someone has already taken this task'; end if;
  if t.created_by = me then raise exception 'You can''t claim a task you posted'; end if;

  update public.community_tasks
     set status = 'claimed', claimed_by = me, claimed_at = now()
   where id = task_id;
end;
$$;

create or replace function public.release_task(task_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.community_tasks;
begin
  select * into t from public.community_tasks where id = task_id for update;
  if not found or t.claimed_by is distinct from auth.uid() or t.status <> 'claimed' then
    raise exception 'You can only give back a task you''re working on';
  end if;

  update public.community_tasks
     set status = 'open', claimed_by = null, claimed_at = null
   where id = task_id;
end;
$$;

create or replace function public.submit_task(task_id uuid, note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.community_tasks;
begin
  select * into t from public.community_tasks where id = task_id for update;
  if not found or t.claimed_by is distinct from auth.uid() or t.status <> 'claimed' then
    raise exception 'You can only finish a task you''re working on';
  end if;

  update public.community_tasks
     set status = 'submitted', submitted_at = now(),
         completion_note = nullif(left(trim(note), 500), '')
   where id = task_id;
end;
$$;

-- approve = true awards the points; false sends the task back to the resident.
create or replace function public.review_task(task_id uuid, approve boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  t  public.community_tasks;
begin
  select * into t from public.community_tasks where id = task_id for update;
  if not found or t.status <> 'submitted' then raise exception 'This task isn''t waiting for review'; end if;
  if t.created_by <> me and not public.is_admin() then
    raise exception 'Only the person who posted this task can confirm it';
  end if;
  if t.claimed_by = me then raise exception 'You can''t confirm your own work'; end if;

  if approve then
    update public.community_tasks
       set status = 'done', verified_by = me, verified_at = now()
     where id = task_id;

    insert into public.point_awards (user_id, points, reason, task_id, awarded_by)
    values (t.claimed_by, t.points, t.title, t.id, me);
  else
    update public.community_tasks
       set status = 'claimed', submitted_at = null
     where id = task_id;
  end if;
end;
$$;

create or replace function public.cancel_task(task_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.community_tasks;
begin
  select * into t from public.community_tasks where id = task_id for update;
  if not found then raise exception 'Task not found'; end if;
  if t.created_by <> auth.uid() and not public.is_admin() then
    raise exception 'Only the person who posted this task can remove it';
  end if;
  if t.status in ('done', 'cancelled') then raise exception 'This task is already closed'; end if;

  update public.community_tasks set status = 'cancelled' where id = task_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Problem reports
-- ---------------------------------------------------------------------------
create type public.problem_status as enum ('open', 'in_progress', 'resolved');

create table public.problem_reports (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(title) between 3 and 120),
  description     text check (char_length(description) <= 2000),
  category        text not null default 'other'
                  check (category in ('maintenance', 'cleanliness', 'safety', 'noise', 'other')),
  location        text check (char_length(location) <= 120),
  photo_path      text,
  status          public.problem_status not null default 'open',
  reported_by     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  resolution_note text check (char_length(resolution_note) <= 500),
  resolved_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index problem_reports_status_idx on public.problem_reports (status, created_at desc);

alter table public.problem_reports enable row level security;

create policy "problems readable by signed-in users"
  on public.problem_reports for select to authenticated using (true);

create policy "residents report problems as themselves"
  on public.problem_reports for insert to authenticated
  with check (reported_by = (select auth.uid()));

create policy "reporter or admin can delete a report"
  on public.problem_reports for delete to authenticated
  using (reported_by = (select auth.uid()) or public.is_admin());

create or replace function public.reset_new_problem()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.status := 'open';
  new.resolution_note := null;
  new.resolved_at := null;
  new.created_at := now();
  new.updated_at := now();
  -- Photos live in the reporter's own folder: problem-photos/<user id>/...
  if new.photo_path is not null and new.photo_path not like new.reported_by::text || '/%' then
    raise exception 'Invalid photo';
  end if;
  return new;
end;
$$;

create trigger problem_reports_reset_new
  before insert on public.problem_reports
  for each row execute function public.reset_new_problem();

create or replace function public.set_problem_status(
  problem_id uuid,
  new_status public.problem_status,
  note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.problem_reports;
begin
  select * into p from public.problem_reports where id = problem_id for update;
  if not found then raise exception 'Report not found'; end if;
  if p.reported_by <> auth.uid() and not public.is_admin() then
    raise exception 'Only the reporter or an admin can change the status';
  end if;

  update public.problem_reports
     set status = new_status,
         resolution_note = case when new_status = 'resolved'
                                then nullif(left(trim(note), 500), '') end,
         resolved_at = case when new_status = 'resolved' then now() end,
         updated_at = now()
   where id = problem_id;
end;
$$;

-- "Me too": one vote per resident per problem.
create table public.problem_votes (
  problem_id uuid not null references public.problem_reports (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (problem_id, user_id)
);

alter table public.problem_votes enable row level security;

create policy "votes readable by signed-in users"
  on public.problem_votes for select to authenticated using (true);

create policy "residents vote as themselves"
  on public.problem_votes for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "residents remove their own vote"
  on public.problem_votes for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Function permissions: signed-in residents only
-- ---------------------------------------------------------------------------
revoke execute on function public.claim_task(uuid) from public, anon;
revoke execute on function public.release_task(uuid) from public, anon;
revoke execute on function public.submit_task(uuid, text) from public, anon;
revoke execute on function public.review_task(uuid, boolean) from public, anon;
revoke execute on function public.cancel_task(uuid) from public, anon;
revoke execute on function public.set_problem_status(uuid, public.problem_status, text) from public, anon;
grant execute on function public.claim_task(uuid) to authenticated;
grant execute on function public.release_task(uuid) to authenticated;
grant execute on function public.submit_task(uuid, text) to authenticated;
grant execute on function public.review_task(uuid, boolean) to authenticated;
grant execute on function public.cancel_task(uuid) to authenticated;
grant execute on function public.set_problem_status(uuid, public.problem_status, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Photo storage: private bucket, readable by signed-in residents,
-- each resident uploads only into their own folder.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('problem-photos', 'problem-photos', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "problem photos readable by signed-in users"
  on storage.objects for select to authenticated
  using (bucket_id = 'problem-photos');

create policy "residents upload problem photos to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'problem-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "residents delete their own problem photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'problem-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
