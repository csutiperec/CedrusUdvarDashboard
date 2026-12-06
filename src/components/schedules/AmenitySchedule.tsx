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
import { capitalize } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import type { Messages } from "@/lib/i18n/messages";
import { CalendarToolbar } from "@/components/calendar/CalendarToolbar";
import { MonthGrid } from "@/components/calendar/MonthGrid";
import { MiniMonth } from "@/components/calendar/MiniMonth";
import { WeekGrid } from "@/components/calendar/WeekGrid";
import { hrefBuilder, type CalendarEvent } from "@/components/calendar/types";
import calendar from "@/components/calendar/calendar.module.css";
import { displayName } from "@/lib/schedules/types";
import { SlotRow } from "./SlotRow";
import { DayBooking } from "./DayBooking";
import { PageHeader } from "@/components/ui/PageHeader";
import styles from "./schedules.module.css";

const TINT: Record<AmenityId, string> = { pool: "var(--teal)", grill: "var(--orange)" };
/** Booked by the whole day ("friends over on the 12th") rather than by time slot. */
const WHOLE_DAY: Record<AmenityId, boolean> = { pool: true, grill: false };

function byDay(bookings: Booking[], userId: string | null, wholeDay: boolean, t: Messages): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const b of bookings) {
    const key = localDateKey(new Date(b.starts_at));
    const mine = b.user_id === userId;
    const list = map.get(key) ?? [];
    const title = mine ? t.common.you : displayName(b.profile, t.common.resident);
    list.push(
      wholeDay
        ? { id: b.id, title, subtitle: b.guests ? t.amenities.guests(b.guests) : (b.note ?? undefined), mine }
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
  const { locale, t } = await getI18n();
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
  const events = byDay(bookings, userId, wholeDay, t);
  const name = t.amenities.names[amenityId];
  const r = t.amenities.rules;

  const rules = wholeDay
    ? [
        r.bookADay,
        r.householdsPerDay(amenity.capacity),
      ]
    : [
        r.open(amenity.opens_at.slice(0, 5), amenity.closes_at.slice(0, 5)),
        r.slots(t.amenities.duration(amenity.slot_minutes)),
        r.householdsAtOnce(amenity.capacity),
        r.slotsPerDay(amenity.max_slots_per_day),
      ];

  return (
    <div className={`${calendar.page} window`} style={{ "--tint": TINT[amenityId] } as React.CSSProperties}>
      <PageHeader app={amenityId} title={name} subtitle={rules.join(" · ")} />
      <CalendarToolbar view={view} date={date} views={VIEWS} hrefFor={hrefFor} />

      {view === "month" && (
        <>
          <MonthGrid date={date} events={events} hrefFor={hrefFor} />
          <p className={calendar.hint}>{wholeDay ? t.amenities.pickDayToBook : t.amenities.pickDayForSlots}</p>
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
          <p className={calendar.hint}>{t.amenities.pickSlot}</p>
        </>
      )}

      {view === "day" && (
        <div className={calendar.dayLayout}>
          <aside className={calendar.sidebar}>
            <MiniMonth date={date} events={events} hrefFor={hrefFor} />
            {mine.length > 0 && (
              <section className={styles.section}>
                <h3 className={styles.sectionHeader}>{t.amenities.yourBookings}</h3>
                <ul className={styles.group}>
                  {mine.map((b) => {
                    const key = localDateKey(new Date(b.starts_at));
                    return (
                      <li key={b.id} className={styles.row}>
                        <div className={styles.rowMain}>
                          <span className={styles.rowTitle}>{relativeDay(key, locale)}</span>
                          <span className={styles.rowSubtitle}>
                            {wholeDay ? (b.guests ? t.amenities.guests(b.guests) : t.amenities.allDay) : `${formatTime(b.starts_at)} – ${formatTime(b.ends_at)}`}
                          </span>
                        </div>
                        <Link className={styles.link} href={hrefFor("day", key)}>
                          {t.amenities.view}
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
              {date === today ? t.common.today : capitalize(formatDay(date, locale))}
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
                  <p className={styles.footnote}>{t.amenities.dayPassed}</p>
                ) : (
                  date === today &&
                  buildSlots(amenity, date, []).every((s) => s.isPast) && (
                    <p className={styles.footnote}>{t.amenities.closedToday(name)}</p>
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
