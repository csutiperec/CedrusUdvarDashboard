import Link from "next/link";
import { formatDay, localDateKey, monthGrid } from "@/lib/schedules/time";
import type { CalendarEvent, HrefFor } from "./types";
import styles from "./calendar.module.css";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_VISIBLE = 3;

/** A full month grid, six weeks starting on Monday, like Calendar's Month view. */
export function MonthGrid({
  date,
  events,
  hrefFor,
}: {
  date: string;
  events: Map<string, CalendarEvent[]>;
  hrefFor: HrefFor;
}) {
  const today = localDateKey();
  const month = date.slice(0, 7);
  const days = monthGrid(date);

  return (
    <div className={styles.month}>
      <div className={styles.monthHead} aria-hidden>
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className={styles.monthBody}>
        {days.map((key) => {
          const list = events.get(key) ?? [];
          const shown = list.slice(0, MAX_VISIBLE);
          const more = list.length - shown.length;
          const outside = key.slice(0, 7) !== month;
          const isToday = key === today;
          const weekend = new Date(`${key}T12:00:00Z`).getUTCDay() % 6 === 0;
          return (
            <Link
              key={key}
              href={hrefFor("day", key)}
              scroll={false}
              className={[
                styles.cell,
                outside && styles.cellOutside,
                weekend && styles.cellWeekend,
                key < today && styles.cellPast,
              ]
                .filter(Boolean)
                .join(" ")}
              aria-label={`${formatDay(key)}${list.length ? `, ${list.length} item${list.length > 1 ? "s" : ""}` : ""}`}
            >
              <span className={`${styles.cellNumber} ${isToday ? styles.today : ""}`}>
                {key.endsWith("-01") && !isToday ? formatDay(key, { day: "numeric", month: "short" }) : Number(key.slice(8))}
              </span>
              <span className={styles.cellEvents}>
                {shown.map((e) => (
                  <span
                    key={e.id}
                    className={[styles.event, e.mine && styles.eventMine, e.open && styles.eventOpen, e.done && styles.eventDone]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {!e.mine && !e.open && <span className={styles.eventDot} />}
                    {e.subtitle ? (
                      <span className={styles.eventStack}>
                        <span className={styles.eventTitle}>{e.title}</span>
                        <span className={styles.eventSubtitle}>{e.subtitle}</span>
                      </span>
                    ) : (
                      <span className={styles.eventTitle}>{e.title}</span>
                    )}
                    {e.time && <span className={styles.eventTime}>{e.time}</span>}
                  </span>
                ))}
                {more > 0 && <span className={styles.more}>{more} more</span>}
              </span>
              {list.length > 0 && (
                <span className={styles.cellDots} aria-hidden>
                  {list.slice(0, 4).map((e) => (
                    <span key={e.id} className={e.mine ? styles.dotMine : e.open ? styles.dotOpen : styles.dot} />
                  ))}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
