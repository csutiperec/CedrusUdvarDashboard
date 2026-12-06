"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState, AmenityId } from "./types";

const AMENITIES: AmenityId[] = ["pool", "grill"];

function friendly(message: string): string {
  // Validation errors raised in the database are already written for people.
  if (/row-level security/i.test(message)) return "You can only change your own entries.";
  if (/duplicate key/i.test(message)) return "Someone just took this. Refresh to see the latest.";
  return message;
}

export async function bookSlot(_prev: ActionState, form: FormData): Promise<ActionState> {
  const amenityId = String(form.get("amenityId")) as AmenityId;
  const startsAt = String(form.get("startsAt"));
  const endsAt = String(form.get("endsAt"));
  const guests = Math.max(0, Math.min(20, Number(form.get("guests") ?? 0) || 0));
  const note = String(form.get("note") ?? "").trim().slice(0, 280) || null;
  if (!AMENITIES.includes(amenityId)) return { error: "Unknown schedule." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("amenity_bookings")
    .insert({ amenity_id: amenityId, starts_at: startsAt, ends_at: endsAt, guests, note });
  if (error) return { error: friendly(error.message) };

  revalidatePath(`/${amenityId}`);
  return { ok: true };
}

export async function cancelBooking(_prev: ActionState, form: FormData): Promise<ActionState> {
  const id = String(form.get("bookingId"));
  const amenityId = String(form.get("amenityId"));
  const supabase = await createClient();
  const { error, count } = await supabase
    .from("amenity_bookings")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error) return { error: friendly(error.message) };
  if (!count) return { error: "You can only cancel your own bookings." };

  revalidatePath(`/${amenityId}`);
  return { ok: true };
}

function trashTask(form: FormData): "out" | "in" {
  return form.get("task") === "out" ? "out" : "in";
}

export async function claimTrashDay(_prev: ActionState, form: FormData): Promise<ActionState> {
  const date = String(form.get("date"));
  const supabase = await createClient();
  const { error } = await supabase.from("trash_duties").insert({ duty_date: date, task: trashTask(form) });
  if (error) return { error: friendly(error.message) };
  revalidatePath("/trash");
  return { ok: true };
}

export async function releaseTrashDay(_prev: ActionState, form: FormData): Promise<ActionState> {
  const date = String(form.get("date"));
  const supabase = await createClient();
  const { error, count } = await supabase
    .from("trash_duties")
    .delete({ count: "exact" })
    .eq("duty_date", date)
    .eq("task", trashTask(form));
  if (error) return { error: friendly(error.message) };
  if (!count) return { error: "You can only give back your own days." };
  revalidatePath("/trash");
  revalidatePath("/leaderboard");
  return { ok: true };
}

export async function setTrashDayDone(_prev: ActionState, form: FormData): Promise<ActionState> {
  const date = String(form.get("date"));
  const done = form.get("done") === "true";
  const supabase = await createClient();
  const { error, count } = await supabase
    .from("trash_duties")
    .update({ completed_at: done ? new Date().toISOString() : null }, { count: "exact" })
    .eq("duty_date", date)
    .eq("task", trashTask(form));
  if (error) return { error: friendly(error.message) };
  if (!count) return { error: "You can only update your own days." };
  revalidatePath("/trash");
  revalidatePath("/leaderboard");
  return { ok: true };
}
