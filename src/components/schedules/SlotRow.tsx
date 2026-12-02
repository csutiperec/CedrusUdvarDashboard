"use client";

import { useActionState } from "react";
import { bookSlot, cancelBooking } from "@/lib/schedules/actions";
import { formatTime } from "@/lib/schedules/time";
import type { AmenityId, Slot } from "@/lib/schedules/types";
import { AvatarStack, displayName } from "./Avatar";
import styles from "./schedules.module.css";

interface Props {
  amenityId: AmenityId;
  capacity: number;
  slot: Slot;
  currentUserId: string | null;
}

export function SlotRow({ amenityId, capacity, slot, currentUserId }: Props) {
  const [bookState, book, booking] = useActionState(bookSlot, null);
  const [cancelState, cancel, cancelling] = useActionState(cancelBooking, null);

  const mine = slot.bookings.find((b) => b.user_id === currentUserId);
  const taken = slot.bookings.length;
  const left = Math.max(0, capacity - taken);
  const full = left === 0;
  const error = bookState?.error ?? cancelState?.error;

  let status: string;
  if (capacity === 1) {
    status = taken ? (mine ? "Booked by you" : `Booked by ${displayName(slot.bookings[0].profile)}`) : "Available";
  } else if (full) {
    status = "Full";
  } else {
    status = `${left} of ${capacity} spots left`;
  }

  return (
    <li className={`${styles.row} ${slot.isPast ? styles.rowPast : ""}`}>
      <div className={styles.rowMain}>
        <span className={styles.rowTitle}>
          {formatTime(slot.startsAt)} – {formatTime(slot.endsAt)}
        </span>
        <span className={`${styles.rowSubtitle} ${mine ? styles.mine : ""}`}>
          {capacity > 1 && mine ? `You're in · ${status}` : status}
        </span>
        {error && <span className={styles.error} role="alert">{error}</span>}
      </div>

      {taken > 0 && capacity > 1 && <AvatarStack people={slot.bookings.map((b) => b.profile)} />}

      {slot.isPast ? null : mine ? (
        <form action={cancel}>
          <input type="hidden" name="bookingId" value={mine.id} />
          <input type="hidden" name="amenityId" value={amenityId} />
          <button className={styles.buttonDestructive} disabled={cancelling}>
            {cancelling ? "Cancelling…" : "Cancel"}
          </button>
        </form>
      ) : full ? null : (
        <form action={book}>
          <input type="hidden" name="amenityId" value={amenityId} />
          <input type="hidden" name="startsAt" value={slot.startsAt} />
          <input type="hidden" name="endsAt" value={slot.endsAt} />
          <button className={styles.buttonTinted} disabled={booking}>
            {booking ? "Booking…" : "Book"}
          </button>
        </form>
      )}
    </li>
  );
}
