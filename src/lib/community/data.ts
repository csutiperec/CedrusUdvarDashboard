import { createClient } from "@/lib/supabase/server";
import type { CommunityTask, LeaderboardRow, ProblemReport } from "./types";

const PERSON = "id, full_name, avatar_url";
const TASK_FIELDS = `*, creator:profiles!community_tasks_created_by_fkey(${PERSON}), claimer:profiles!community_tasks_claimed_by_fkey(${PERSON})`;

export async function getIsAdmin(userId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("is_admin").eq("id", userId).maybeSingle();
  return Boolean(data?.is_admin);
}

/** Every task that is still in play, plus the most recently completed ones. */
export async function getTasks() {
  const supabase = await createClient();
  const [active, done] = await Promise.all([
    supabase
      .from("community_tasks")
      .select(TASK_FIELDS)
      .in("status", ["open", "claimed", "submitted"])
      .order("created_at", { ascending: false }),
    supabase
      .from("community_tasks")
      .select(TASK_FIELDS)
      .eq("status", "done")
      .order("verified_at", { ascending: false })
      .limit(10),
  ]);
  if (active.error) throw new Error(active.error.message);
  if (done.error) throw new Error(done.error.message);
  return {
    active: (active.data ?? []) as unknown as CommunityTask[],
    done: (done.data ?? []) as unknown as CommunityTask[],
  };
}

export async function getLeaderboard(): Promise<LeaderboardRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("leaderboard").select("*");
  if (error) throw new Error(error.message);
  return (data ?? []) as LeaderboardRow[];
}

export async function getMyPoints(userId: string): Promise<LeaderboardRow | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("leaderboard").select("*").eq("user_id", userId).maybeSingle();
  return (data as LeaderboardRow | null) ?? null;
}

export async function getProblems(userId: string, show: "active" | "resolved") {
  const supabase = await createClient();
  let query = supabase
    .from("problem_reports")
    .select(
      `*, reporter:profiles!problem_reports_reported_by_fkey(${PERSON}), problem_votes(user_id)`,
    )
    .order("created_at", { ascending: false });
  query =
    show === "resolved"
      ? query.eq("status", "resolved").limit(50)
      : query.in("status", ["open", "in_progress"]);

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  type Row = Omit<ProblemReport, "votes" | "voted" | "photo_url"> & {
    problem_votes: { user_id: string }[];
  };
  const rows = (data ?? []) as unknown as Row[];

  // Photos sit in a private bucket; hand out short-lived links.
  const paths = rows.map((r) => r.photo_path).filter((p): p is string => Boolean(p));
  const urls = new Map<string, string>();
  if (paths.length) {
    const { data: signed } = await supabase.storage
      .from("problem-photos")
      .createSignedUrls(paths, 60 * 60);
    for (const s of signed ?? []) if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl);
  }

  return rows.map(({ problem_votes, ...r }): ProblemReport => ({
    ...r,
    photo_url: r.photo_path ? (urls.get(r.photo_path) ?? null) : null,
    votes: problem_votes.length,
    voted: problem_votes.some((v) => v.user_id === userId),
  }));
}

export async function countActiveProblems(): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("problem_reports")
    .select("id", { count: "exact", head: true })
    .in("status", ["open", "in_progress"]);
  return count ?? 0;
}

export async function countOpenTasks(): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("community_tasks")
    .select("id", { count: "exact", head: true })
    .eq("status", "open");
  return count ?? 0;
}
