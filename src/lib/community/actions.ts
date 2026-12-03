"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { PROBLEM_CATEGORIES, type ActionState, type ProblemStatus } from "./types";

function friendly(message: string): string {
  // Errors raised by the database functions are already written for people.
  if (/row-level security|permission denied/i.test(message)) return "You can't do that.";
  if (/check constraint/i.test(message)) return "Please check the details and try again.";
  return message;
}

function text(form: FormData, key: string, max: number): string | null {
  const value = String(form.get(key) ?? "").trim().slice(0, max);
  return value || null;
}

function refresh() {
  revalidatePath("/tasks");
  revalidatePath("/leaderboard");
  revalidatePath("/");
}

// ---------------------------------------------------------------- Tasks

export async function createTask(_prev: ActionState, form: FormData): Promise<ActionState> {
  const title = text(form, "title", 120);
  const points = Number(form.get("points"));
  const due = text(form, "due_date", 10);
  if (!title || title.length < 3) return { error: "Give the task a short title." };
  if (!Number.isInteger(points) || points < 1 || points > 50) {
    return { error: "Points must be between 1 and 50." };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Please sign in again." };

  const { error } = await supabase.from("community_tasks").insert({
    title,
    description: text(form, "description", 2000),
    points,
    due_date: due && /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : null,
    created_by: auth.user.id,
  });
  if (error) return { error: friendly(error.message) };
  refresh();
  return { ok: true };
}

async function taskRpc(fn: string, args: Record<string, unknown>): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  if (error) return { error: friendly(error.message) };
  refresh();
  return { ok: true };
}

export async function taskAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const taskId = String(form.get("taskId"));
  switch (String(form.get("intent"))) {
    case "claim":
      return taskRpc("claim_task", { task_id: taskId });
    case "release":
      return taskRpc("release_task", { task_id: taskId });
    case "submit":
      return taskRpc("submit_task", { task_id: taskId, note: text(form, "note", 500) });
    case "approve":
      return taskRpc("review_task", { task_id: taskId, approve: true });
    case "reject":
      return taskRpc("review_task", { task_id: taskId, approve: false });
    case "cancel":
      return taskRpc("cancel_task", { task_id: taskId });
    default:
      return { error: "Unknown action." };
  }
}

// ---------------------------------------------------------------- Problems

const CATEGORY_IDS: string[] = PROBLEM_CATEGORIES.map((c) => c.id);
const STATUSES: ProblemStatus[] = ["open", "in_progress", "resolved"];

export async function reportProblem(_prev: ActionState, form: FormData): Promise<ActionState> {
  const title = text(form, "title", 120);
  const category = String(form.get("category") ?? "other");
  if (!title || title.length < 3) return { error: "Describe the problem in a few words." };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Please sign in again." };

  // The photo was uploaded straight from the browser into the reporter's folder.
  const photoPath = text(form, "photo_path", 300);
  const { error } = await supabase.from("problem_reports").insert({
    title,
    description: text(form, "description", 2000),
    location: text(form, "location", 120),
    category: CATEGORY_IDS.includes(category) ? category : "other",
    photo_path: photoPath?.startsWith(`${auth.user.id}/`) ? photoPath : null,
    reported_by: auth.user.id,
  });
  if (error) return { error: friendly(error.message) };
  revalidatePath("/problems");
  revalidatePath("/");
  return { ok: true };
}

export async function problemAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const problemId = String(form.get("problemId"));
  const intent = String(form.get("intent"));
  const supabase = await createClient();

  if (intent === "vote" || intent === "unvote") {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return { error: "Please sign in again." };
    const { error } =
      intent === "vote"
        ? await supabase
            .from("problem_votes")
            .upsert({ problem_id: problemId, user_id: auth.user.id }, { ignoreDuplicates: true })
        : await supabase
            .from("problem_votes")
            .delete()
            .eq("problem_id", problemId)
            .eq("user_id", auth.user.id);
    if (error) return { error: friendly(error.message) };
  } else if (intent === "delete") {
    const { data, error } = await supabase
      .from("problem_reports")
      .delete()
      .eq("id", problemId)
      .select("photo_path");
    if (error) return { error: friendly(error.message) };
    if (!data?.length) return { error: "Only the reporter can delete this." };
    const photo = data[0].photo_path as string | null;
    if (photo) await supabase.storage.from("problem-photos").remove([photo]);
  } else if (STATUSES.includes(intent as ProblemStatus)) {
    const { error } = await supabase.rpc("set_problem_status", {
      problem_id: problemId,
      new_status: intent,
      note: text(form, "note", 500),
    });
    if (error) return { error: friendly(error.message) };
  } else {
    return { error: "Unknown action." };
  }

  revalidatePath("/problems");
  revalidatePath("/");
  return { ok: true };
}
