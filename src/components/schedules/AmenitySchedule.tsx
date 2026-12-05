import Link from "next/link";
import { getAmenityDay, getCurrentPerson, getMyUpcomingBookings } from "@/lib/schedules/data";
import { PendingContent, PendingScope } from "@/components/ui/PendingScope";
import { formatTime, isDateKey, localDateKey, relativeDay, addDays } from "@/lib/schedules/time";
import type { AmenityId } from "@/lib/schedules/types";
import { DayStrip } from "./DayStrip";
import { SlotRow } from "./SlotRow";
import { PageHeader } from "@/components/ui/PageHeader";
import styles from "./schedules.module.css";

const TINT: Record<AmenityId, string> = { pool: "var(--teal)", grill: "var(--orange)" };

function hours(minutes: number) {
  return minutes % 60 === 0 ? `${minutes / 60} hour${minutes === 60 ? "" : "s"}` : `${minutes} min`;
}

export async function AmenitySchedule({ amenityId, date }: { amenityId: AmenityId; date?: string }) {
  const today = localDateKey();
  const day = isDateKey(date) && date >= today && date <= addDays(today, 13) ? date : today;

  const mePromise = getCurrentPerson();
  const [me, { amenity, slots }, mine] = await Promise.all([
    mePromise,
    getAmenityDay(amenityId, day),
    mePromise.then((p) => (p ? getMyUpcomingBookings(amenityId, p.id) : [])),
  ]);

  const rules = [
    `Open ${amenity.opens_at.slice(0, 5)}–${amenity.closes_at.slice(0, 5)}`,
    `${hours(amenity.slot_minutes)} slots`,
    amenity.capacity > 1 ? `up to ${amenity.capacity} households at once` : "one household at a time",
    `${amenity.max_slots_per_day} slot${amenity.max_slots_per_day > 1 ? "s" : ""} a day each`,
  ];

  return (
    <div className={styles.page} style={{ "--tint": TINT[amenityId] } as React.CSSProperties}>
      <PageHeader title={amenity.name} subtitle={rules.join(" · ")} />

      {mine.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionHeader}>Your bookings</h2>
          <ul className={styles.group}>
            {mine.map((b) => (
              <li key={b.id} className={styles.row}>
                <div className={styles.rowMain}>
                  <span className={styles.rowTitle}>{relativeDay(localDateKey(new Date(b.starts_at)))}</span>
                  <span className={styles.rowSubtitle}>
                    {formatTime(b.starts_at)} – {formatTime(b.ends_at)}
                  </span>
                </div>
                <Link className={styles.link} href={`/${amenityId}?date=${localDateKey(new Date(b.starts_at))}`}>
                  View
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={styles.section}>
        <PendingScope>
        <DayStrip basePath={`/${amenityId}`} selected={day} />
        <PendingContent>
        <h2 className={styles.sectionHeader}>{relativeDay(day)}</h2>
        <ul className={styles.group}>
          {slots.map((slot) => (
            <SlotRow
              key={slot.startsAt}
              amenityId={amenityId}
              capacity={amenity.capacity}
              slot={slot}
              me={me}
            />
          ))}
        </ul>
        {slots.every((s) => s.isPast) && (
          <p className={styles.footnote}>{amenity.name} is closed for today. Pick another day above.</p>
        )}
        </PendingContent>
        </PendingScope>
      </section>
    </div>
  );
}
