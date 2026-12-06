"use client";

import { useActionState, useOptimistic, useState } from "react";
import { bookSlot, cancelBooking } from "@/lib/schedules/actions";
import { displayName, type ActionState, type AmenityId, type Booking, type Person, type Slot } from "@/lib/schedules/types";
import { useI18n } from "@/lib/i18n/client";
import { Avatar } from "./Avatar";
import styles from "./schedules.module.css";

/** Whole-day booking ("I have friends over on the 12th"): who is in, plus a short form. */
export function DayBooking({
  amenityId,
  capacity,
  slot,
  me,
}: {
  amenityId: AmenityId;
  capacity: number;
  slot: Slot;
  me: Person | null;
}) {
  const { t } = useI18n();
  const a = t.amenities;
  const [bookings, setBookings] = useOptimistic(slot.bookings);
  const [guests, setGuests] = useState(0);

  const [bookState, book, booking] = useActionState(async (prev: ActionState, form: FormData) => {
    if (me) {
      const optimistic: Booking = {
        id: "pending",
        amenity_id: amenityId,
        user_id: me.id,
        starts_at: slot.startsAt,
        ends_at: slot.endsAt,
        guests: Number(form.get("guests")) || 0,
        note: String(form.get("note") ?? "").trim() || null,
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
  const error = saving ? undefined : (bookState?.error ?? cancelState?.error);
  const mine = bookings.find((b) => b.user_id === me?.id);
  const full = bookings.length >= capacity;
  const past = new Date(slot.endsAt).getTime() < Date.now();

  return (
    <>
      <ul className={styles.group}>
        {bookings.length === 0 && (
          <li className={styles.row}>
            <div className={styles.rowMain}>
              <span className={styles.rowTitle}>{a.freeAllDay}</span>
              <span className={styles.rowSubtitle}>{a.nobodyBooked}</span>
            </div>
          </li>
        )}
        {bookings.map((b) => {
          const isMine = b.user_id === me?.id;
          return (
            <li key={b.id} className={styles.row}>
              <Avatar person={b.profile} size={32} />
              <div className={styles.rowMain}>
                <span className={styles.rowTitle}>{isMine ? t.common.you : displayName(b.profile, t.common.resident)}</span>
                <span className={`${styles.rowSubtitle} ${isMine ? styles.mine : ""}`}>
                  {b.guests ? a.guests(b.guests) : a.noGuests}
                  {b.note ? ` · ${b.note}` : ""}
                </span>
              </div>
              {isMine && !past && (
                <form action={cancel}>
                  <input type="hidden" name="bookingId" value={b.id} />
                  <input type="hidden" name="amenityId" value={amenityId} />
                  <button className={styles.buttonDestructive} disabled={saving || b.id === "pending"}>
                    {t.common.cancel}
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ul>

      {!past && !mine && !full && (
        <form action={book} className={styles.dayForm}>
          <input type="hidden" name="amenityId" value={amenityId} />
          <input type="hidden" name="startsAt" value={slot.startsAt} />
          <input type="hidden" name="endsAt" value={slot.endsAt} />
          <input type="hidden" name="guests" value={guests} />
          <div className={styles.formRow}>
            <span className={styles.formLabel}>{a.guestsLabel}</span>
            <div className={styles.stepper}>
              <button type="button" onClick={() => setGuests((g) => Math.max(0, g - 1))} disabled={guests === 0} aria-label={a.fewerGuests}>
                −
              </button>
              <span className={styles.stepperValue}>{guests}</span>
              <button type="button" onClick={() => setGuests((g) => Math.min(20, g + 1))} disabled={guests === 20} aria-label={a.moreGuests}>
                +
              </button>
            </div>
          </div>
          <div className={styles.formRow}>
            <input
              className={styles.formInput}
              name="note"
              maxLength={280}
              placeholder={a.notePlaceholder}
              aria-label={a.note}
            />
          </div>
          <div className={styles.formRow}>
            <button className={styles.buttonFilled} disabled={saving}>
              {a.bookThisDay}
            </button>
          </div>
        </form>
      )}

      {error && <p className={styles.error} role="alert">{error}</p>}
      {!past && !mine && full && <p className={styles.footnote}>{a.dayFull}</p>}
    </>
  );
}
