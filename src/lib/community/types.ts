export type ActionState = { ok?: boolean; error?: string } | null;

export interface Person {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

export type TaskStatus = "open" | "claimed" | "submitted" | "done" | "cancelled";

export interface CommunityTask {
  id: string;
  title: string;
  description: string | null;
  points: number;
  due_date: string | null;
  status: TaskStatus;
  created_by: string;
  claimed_by: string | null;
  claimed_at: string | null;
  submitted_at: string | null;
  completion_note: string | null;
  verified_at: string | null;
  created_at: string;
  creator: Person | null;
  claimer: Person | null;
}

export interface LeaderboardRow {
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  total_points: number;
  month_points: number;
  tasks_done: number;
}

export type ProblemStatus = "open" | "in_progress" | "resolved";

export const PROBLEM_CATEGORIES = [
  { id: "maintenance", label: "Maintenance", tint: "var(--orange)" },
  { id: "cleanliness", label: "Cleanliness", tint: "var(--teal)" },
  { id: "safety", label: "Safety", tint: "var(--red)" },
  { id: "noise", label: "Noise", tint: "var(--indigo)" },
  { id: "other", label: "Other", tint: "var(--secondary-label)" },
] as const;

export type ProblemCategory = (typeof PROBLEM_CATEGORIES)[number]["id"];

export interface ProblemReport {
  id: string;
  title: string;
  description: string | null;
  category: ProblemCategory;
  location: string | null;
  photo_path: string | null;
  photo_url: string | null;
  status: ProblemStatus;
  reported_by: string;
  resolution_note: string | null;
  resolved_at: string | null;
  created_at: string;
  reporter: Person | null;
  votes: number;
  voted: boolean;
}

export function displayName(person: Pick<Person, "full_name"> | null | undefined) {
  return person?.full_name || "A resident";
}
