"use client";

import { useActionState, useOptimistic } from "react";
import { bookSlot, cancelBooking } from "@/lib/schedules/actions";
import { formatTime } from "@/lib/schedules/time";
import { displayName, type ActionState, type AmenityId, type Booking, type Person, type Slot } from "@/lib/schedules/types";
import { useI18n } from "@/lib/i18n/client";
import { AvatarStack } from "./Avatar";
import styles from "./schedules.module.css";

interface Props {
  amenityId: AmenityId;
  capacity: number;
  slot: Slot;
  me: Person | null;
}

export function SlotRow({ amenityId, capacity, slot, me }: Props) {
  const { t } = useI18n();
  // Show the booking (or its removal) the moment the button is tapped. If the
  // server refuses, React drops the optimistic value and the error shows.
  const [bookings, setBookings] = useOptimistic(slot.bookings);

  const [bookState, book, booking] = useActionState(async (prev: ActionState, form: FormData) => {
    if (me) {
      const optimistic: Booking = {
        id: "pending",
        amenity_id: amenityId,
        user_id: me.id,
        starts_at: slot.startsAt,
        ends_at: slot.endsAt,
        guests: 0,
        note: null,
        profile: me,
      };
      setBookings([...slot.bookings, optimistic]);
    }
    return bookSlot(prev, form);
  }, null);

  const [cancelState, cancel, cancelling] = useActionState(async (prev: ActionState, form: FormData) => {
    setBookings(slot.bookings.filter((b) => b.user_id !== me?.id));
    return cancelBooking(prev, form);
  }, null);

  const saving = booking || cancelling;
  const mine = bookings.find((b) => b.user_id === me?.id);
  const taken = bookings.length;
  const left = Math.max(0, capacity - taken);
  const full = left === 0;
  const error = saving ? undefined : (bookState?.error ?? cancelState?.error);

  let status: string;
  if (capacity === 1) {
    status = taken
      ? mine
        ? t.amenities.bookedByYou
        : t.amenities.bookedBy(displayName(bookings[0].profile, t.common.resident))
      : t.calendar.available;
  } else if (full) {
    status = t.calendar.full;
  } else {
    status = t.amenities.spotsLeft(left, capacity);
  }

  return (
    <li className={`${styles.row} ${slot.isPast ? styles.rowPast : ""}`}>
      <div className={styles.rowMain}>
        <span className={styles.rowTitle}>
          {formatTime(slot.startsAt)} – {formatTime(slot.endsAt)}
        </span>
        <span className={`${styles.rowSubtitle} ${mine ? styles.mine : ""}`}>
          {capacity > 1 && mine ? t.amenities.youreIn(status) : status}
        </span>
        {error && <span className={styles.error} role="alert">{error}</span>}
      </div>

      {taken > 0 && capacity > 1 && <AvatarStack people={bookings.map((b) => b.profile)} />}

      {slot.isPast ? null : mine ? (
        <form action={cancel}>
          <input type="hidden" name="bookingId" value={mine.id} />
          <input type="hidden" name="amenityId" value={amenityId} />
          <button className={styles.buttonDestructive} disabled={saving}>
            {t.common.cancel}
          </button>
        </form>
      ) : full ? null : (
        <form action={book}>
          <input type="hidden" name="amenityId" value={amenityId} />
          <input type="hidden" name="startsAt" value={slot.startsAt} />
          <input type="hidden" name="endsAt" value={slot.endsAt} />
          <button className={styles.buttonTinted} disabled={saving}>
            {t.amenities.book}
          </button>
        </form>
      )}
    </li>
  );
}
