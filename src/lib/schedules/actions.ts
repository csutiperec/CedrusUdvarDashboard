"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { translateDbError } from "@/lib/i18n/dbErrors";
import { getI18n } from "@/lib/i18n/server";
import type { ActionState, AmenityId } from "./types";

const AMENITIES: AmenityId[] = ["pool", "grill"];

async function friendly(message: string): Promise<string> {
  // Validation errors raised in the database are already written for people (in English).
  const { locale, t } = await getI18n();
  if (/row-level security/i.test(message)) return t.errors.onlyOwnEntries;
  if (/duplicate key/i.test(message)) return t.errors.someoneTookIt;
  return translateDbError(message, locale);
}

async function fail(key: keyof Awaited<ReturnType<typeof getI18n>>["t"]["errors"]): Promise<ActionState> {
  return { error: (await getI18n()).t.errors[key] };
}

export async function bookSlot(_prev: ActionState, form: FormData): Promise<ActionState> {
  const amenityId = String(form.get("amenityId")) as AmenityId;
  const startsAt = String(form.get("startsAt"));
  const endsAt = String(form.get("endsAt"));
  const guests = Math.max(0, Math.min(20, Number(form.get("guests") ?? 0) || 0));
  const note = String(form.get("note") ?? "").trim().slice(0, 280) || null;
  if (!AMENITIES.includes(amenityId)) return fail("unknownSchedule");

  const supabase = await createClient();
  const { error } = await supabase
    .from("amenity_bookings")
    .insert({ amenity_id: amenityId, starts_at: startsAt, ends_at: endsAt, guests, note });
  if (error) return { error: await friendly(error.message) };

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
  if (error) return { error: await friendly(error.message) };
  if (!count) return fail("onlyOwnBookings");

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
  if (error) return { error: await friendly(error.message) };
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
  if (error) return { error: await friendly(error.message) };
  if (!count) return fail("onlyOwnDaysGiveBack");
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
  if (error) return { error: await friendly(error.message) };
  if (!count) return fail("onlyOwnDaysUpdate");
  revalidatePath("/trash");
  revalidatePath("/leaderboard");
  return { ok: true };
}
