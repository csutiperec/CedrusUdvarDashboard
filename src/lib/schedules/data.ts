import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { addDays, isoWeekday, localDateKey, timeToMinutes, zonedInstant } from "./time";
import type { Amenity, AmenityId, Booking, Person, Slot, TrashDuty, TrashTask } from "./types";

const PROFILE = "profile:profiles(id, full_name, avatar_url)";

export async function getCurrentUserId(): Promise<string | null> {
  return (await getUser())?.id ?? null;
}

/** The signed-in resident as a Person, so the UI can show them on a row before the server confirms. */
export async function getCurrentPerson(): Promise<Person | null> {
  const user = await getUser();
  return user ? { id: user.id, full_name: user.name, avatar_url: user.avatarUrl } : null;
}

export async function getAmenity(amenityId: AmenityId): Promise<Amenity> {
  const supabase = await createClient();
  const { data: amenity, error } = await supabase
    .from("amenities")
    .select("*")
    .eq("id", amenityId)
    .single<Amenity>();
  if (error || !amenity) throw new Error(error?.message ?? "Amenity not found");
  return amenity;
}

/** Bookings that start on any day from `fromKey` up to and including `toKey`. */
export async function getAmenityBookings(amenityId: AmenityId, fromKey: string, toKey: string): Promise<Booking[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("amenity_bookings")
    .select(`id, amenity_id, user_id, starts_at, ends_at, guests, note, ${PROFILE}`)
    .eq("amenity_id", amenityId)
    .gte("starts_at", zonedInstant(fromKey, 0).toISOString())
    .lt("starts_at", zonedInstant(addDays(toKey, 1), 0).toISOString())
    .order("starts_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Booking[];
}

/** The bookable slots of one day, with the bookings that fall in each. */
export function buildSlots(amenity: Amenity, day: string, bookings: Booking[]): Slot[] {
  const open = timeToMinutes(amenity.opens_at);
  const close = timeToMinutes(amenity.closes_at);
  const now = Date.now();
  const slots: Slot[] = [];
  for (let m = open; m + amenity.slot_minutes <= close; m += amenity.slot_minutes) {
    const start = zonedInstant(day, m);
    const end = zonedInstant(day, m + amenity.slot_minutes);
    slots.push({
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      isPast: start.getTime() < now,
      bookings: bookings.filter((b) => new Date(b.starts_at) < end && new Date(b.ends_at) > start),
    });
  }
  return slots;
}

export async function getMyUpcomingBookings(amenityId: AmenityId, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("amenity_bookings")
    .select(`id, amenity_id, user_id, starts_at, ends_at, guests, note, ${PROFILE}`)
    .eq("amenity_id", amenityId)
    .eq("user_id", userId)
    .gte("ends_at", new Date().toISOString())
    .order("starts_at")
    .limit(10);
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Booking[];
}

/** Every put-out and bring-in job done from `fromKey` to `toKey` (inclusive), with who signed up. */
export async function getTrashTasks(fromKey: string, toKey: string): Promise<TrashTask[]> {
  // A put-out job on `toKey` belongs to the collection the day after.
  const lastCollection = addDays(toKey, 1);
  const supabase = await createClient();
  const [{ data: days, error: daysError }, { data: duties, error: dutiesError }] = await Promise.all([
    supabase.from("trash_collection_days").select("iso_weekday, label"),
    supabase
      .from("trash_duties")
      .select(`duty_date, task, user_id, completed_at, ${PROFILE}`)
      .gte("duty_date", fromKey)
      .lte("duty_date", lastCollection),
  ]);
  if (daysError) throw new Error(daysError.message);
  if (dutiesError) throw new Error(dutiesError.message);

  const labels = new Map((days ?? []).map((d) => [d.iso_weekday as number, d.label as string]));
  const byKey = new Map(((duties ?? []) as unknown as TrashDuty[]).map((d) => [`${d.duty_date}/${d.task}`, d]));

  const result: TrashTask[] = [];
  for (let key = fromKey; key <= lastCollection; key = addDays(key, 1)) {
    const label = labels.get(isoWeekday(key));
    if (!label) continue;
    const out = addDays(key, -1);
    if (out >= fromKey && out <= toKey) {
      result.push({ date: out, collection: key, kind: "out", label, duty: byKey.get(`${key}/out`) ?? null });
    }
    if (key <= toKey) {
      result.push({ date: key, collection: key, kind: "in", label, duty: byKey.get(`${key}/in`) ?? null });
    }
  }
  // By day, with the morning bring-in before the evening put-out.
  return result.sort((x, y) => x.date.localeCompare(y.date) || (x.kind === "in" ? -1 : 1));
}

export async function getTrashRota(weeks = 8): Promise<TrashTask[]> {
  const today = localDateKey();
  return getTrashTasks(today, addDays(today, weeks * 7 - 1));
}
