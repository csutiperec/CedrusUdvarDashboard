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

export interface TrashDuty {
  duty_date: string;
  user_id: string;
  completed_at: string | null;
  profile: Person | null;
}

export interface TrashDay {
  date: string;
  label: string;
  duty: TrashDuty | null;
}

export type ActionState = { error?: string; ok?: boolean } | null;
