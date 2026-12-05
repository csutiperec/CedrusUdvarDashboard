export type AmenityId = "pool" | "grill";

export interface Amenity {
  id: AmenityId;
  name: string;
  opens_at: string;
  closes_at: string;
  slot_minutes: number;
  capacity: number;
  max_slots_per_day: number;
}

export interface Person {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

export interface Booking {
  id: string;
  amenity_id: AmenityId;
  user_id: string;
  starts_at: string;
  ends_at: string;
  guests: number;
  note: string | null;
  profile: Person | null;
}

export interface Slot {
  startsAt: string; // ISO
  endsAt: string; // ISO
  bookings: Booking[];
  isPast: boolean;
}

export type TrashTaskKind = "out" | "in";

export const TASK_NAME: Record<TrashTaskKind, string> = { out: "Put out", in: "Bring in" };

export interface TrashDuty {
  duty_date: string; // the collection day
  task: TrashTaskKind;
  user_id: string;
  completed_at: string | null;
  profile: Person | null;
}

/** One job on the bin rota: put out (evening before) or bring in (collection day). */
export interface TrashTask {
  /** Day the job is done. */
  date: string;
  /** Collection day it belongs to. */
  collection: string;
  kind: TrashTaskKind;
  label: string;
  duty: TrashDuty | null;
}

export type ActionState = { error?: string; ok?: boolean } | null;
