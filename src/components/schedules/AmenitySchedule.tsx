import Link from "next/link";
import { buildSlots, getAmenity, getAmenityBookings, getCurrentPerson, getMyUpcomingBookings } from "@/lib/schedules/data";
import {
  formatDay,
  formatTime,
  isDateKey,
  localDateKey,
  monthGrid,
  relativeDay,
  timeToMinutes,
  weekDays,
  zonedInstant,
  type CalendarView,
} from "@/lib/schedules/time";
import type { AmenityId, Booking } from "@/lib/schedules/types";
import { CalendarToolbar } from "@/components/calendar/CalendarToolbar";
import { MonthGrid } from "@/components/calendar/MonthGrid";
import { MiniMonth } from "@/components/calendar/MiniMonth";
import { WeekGrid } from "@/components/calendar/WeekGrid";
import { hrefBuilder, type CalendarEvent } from "@/components/calendar/types";
import calendar from "@/components/calendar/calendar.module.css";
import { displayName } from "./Avatar";
import { SlotRow } from "./SlotRow";
import { DayBooking } from "./DayBooking";
import { PageHeader } from "@/components/ui/PageHeader";
import styles from "./schedules.module.css";

const TINT: Record<AmenityId, string> = { pool: "var(--teal)", grill: "var(--orange)" };
/** Booked by the whole day ("friends over on the 12th") rather than by time slot. */
const WHOLE_DAY: Record<AmenityId, boolean> = { pool: true, grill: false };

function hours(minutes: number) {
  return minutes % 60 === 0 ? `${minutes / 60} hour${minutes === 60 ? "" : "s"}` : `${minutes} min`;
}

function byDay(bookings: Booking[], userId: string | null, wholeDay: boolean): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const b of bookings) {
    const key = localDateKey(new Date(b.starts_at));
    const mine = b.user_id === userId;
    const list = map.get(key) ?? [];
    const title = mine ? "You" : displayName(b.profile);
    list.push(
      wholeDay
        ? { id: b.id, title, subtitle: b.guests ? `${b.guests} guest${b.guests > 1 ? "s" : ""}` : (b.note ?? undefined), mine }
        : { id: b.id, time: formatTime(b.starts_at), title, mine },
    );
    map.set(key, list);
  }
  return map;
}

export async function AmenitySchedule({
  amenityId,
  view: requestedView,
  date: requestedDate,
}: {
  amenityId: AmenityId;
  view?: string;
  date?: string;
}) {
  const today = localDateKey();
  const wholeDay = WHOLE_DAY[amenityId];
  const VIEWS: CalendarView[] = wholeDay ? ["day", "month"] : ["day", "week", "month"];
  const view = VIEWS.includes(requestedView as CalendarView) ? (requestedView as CalendarView) : "month";
  const date = isDateKey(requestedDate) ? requestedDate : today;
  const hrefFor = hrefBuilder(`/${amenityId}`);

  // Month and Day (its sidebar) show a whole month grid; Week shows seven days.
  const range = view === "week" ? weekDays(date) : monthGrid(date);
  const from = range[0];
  const to = range[range.length - 1];

  const mePromise = getCurrentPerson();
  const [me, amenity, bookings, mine] = await Promise.all([
    mePromise,
    getAmenity(amenityId),
    getAmenityBookings(amenityId, from, to),
    view === "day" ? mePromise.then((p) => (p ? getMyUpcomingBookings(amenityId, p.id) : [])) : Promise.resolve([]),
  ]);
  const userId = me?.id ?? null;
  const events = byDay(bookings, userId, wholeDay);

  const rules = wholeDay
    ? [
        "Book a day when you have people over",
        amenity.capacity > 1 ? `up to ${amenity.capacity} households a day` : "one household a day",
      ]
    : [
    `Open ${amenity.opens_at.slice(0, 5)}–${amenity.closes_at.slice(0, 5)}`,
    `${hours(amenity.slot_minutes)} slots`,
    amenity.capacity > 1 ? `up to ${amenity.capacity} households at once` : "one household at a time",
    `${amenity.max_slots_per_day} slot${amenity.max_slots_per_day > 1 ? "s" : ""} a day each`,
  ];

  return (
    <div className={calendar.page} style={{ "--tint": TINT[amenityId] } as React.CSSProperties}>
      <PageHeader title={amenity.name} subtitle={rules.join(" · ")} />
      <CalendarToolbar view={view} date={date} views={VIEWS} hrefFor={hrefFor} />

      {view === "month" && (
        <>
          <MonthGrid date={date} events={events} hrefFor={hrefFor} />
          <p className={calendar.hint}>{wholeDay ? "Pick a day to book it." : "Pick a day to see its slots and book."}</p>
        </>
      )}

      {view === "week" && (
        <>
          <WeekGrid
            days={range}
            slotsByDay={new Map(range.map((key) => [key, buildSlots(amenity, key, bookings)]))}
            opens={timeToMinutes(amenity.opens_at)}
            closes={timeToMinutes(amenity.closes_at)}
            capacity={amenity.capacity}
            currentUserId={userId}
            hrefFor={hrefFor}
          />
          <p className={calendar.hint}>Pick a slot to book it.</p>
        </>
      )}

      {view === "day" && (
        <div className={calendar.dayLayout}>
          <aside className={calendar.sidebar}>
            <MiniMonth date={date} events={events} hrefFor={hrefFor} />
            {mine.length > 0 && (
              <section className={styles.section}>
                <h3 className={styles.sectionHeader}>Your bookings</h3>
                <ul className={styles.group}>
                  {mine.map((b) => {
                    const key = localDateKey(new Date(b.starts_at));
                    return (
                      <li key={b.id} className={styles.row}>
                        <div className={styles.rowMain}>
                          <span className={styles.rowTitle}>{relativeDay(key)}</span>
                          <span className={styles.rowSubtitle}>
                            {wholeDay ? (b.guests ? `${b.guests} guest${b.guests > 1 ? "s" : ""}` : "All day") : `${formatTime(b.starts_at)} – ${formatTime(b.ends_at)}`}
                          </span>
                        </div>
                        <Link className={styles.link} href={hrefFor("day", key)}>
                          View
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </aside>

          <section className={calendar.dayMain}>
            <h3 className={styles.sectionHeader}>
              {date === today ? "Today" : formatDay(date)}
            </h3>
            {wholeDay ? (
              <DayBooking
                key={date}
                amenityId={amenityId}
                capacity={amenity.capacity}
                slot={{
                  startsAt: zonedInstant(date, timeToMinutes(amenity.opens_at)).toISOString(),
                  endsAt: zonedInstant(date, timeToMinutes(amenity.closes_at)).toISOString(),
                  isPast: date < today,
                  bookings: bookings.filter((b) => localDateKey(new Date(b.starts_at)) === date),
                }}
                me={me}
              />
            ) : (
              <>
                <ul className={styles.group}>
                  {buildSlots(amenity, date, bookings).map((slot) => (
                    <SlotRow key={slot.startsAt} amenityId={amenityId} capacity={amenity.capacity} slot={slot} me={me} />
                  ))}
                </ul>
                {date < today ? (
                  <p className={styles.footnote}>This day has passed.</p>
                ) : (
                  date === today &&
                  buildSlots(amenity, date, []).every((s) => s.isPast) && (
                    <p className={styles.footnote}>{amenity.name} is closed for today. Pick another day.</p>
                  )
                )}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
