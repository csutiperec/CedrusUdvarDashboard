import Link from "next/link";
import { formatDay, localDateKey, monthGrid, weekdayNames } from "@/lib/schedules/time";
import { capitalize } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import type { CalendarEvent, HrefFor } from "./types";
import styles from "./calendar.module.css";

const MAX_VISIBLE = 3;

/** A full month grid, six weeks starting on Monday, like Calendar's Month view. */
export async function MonthGrid({
  date,
  events,
  hrefFor,
}: {
  date: string;
  events: Map<string, CalendarEvent[]>;
  hrefFor: HrefFor;
}) {
  const { locale, t } = await getI18n();
  const today = localDateKey();
  const month = date.slice(0, 7);
  const days = monthGrid(date);

  return (
    <div className={styles.month}>
      <div className={styles.monthHead} aria-hidden>
        {weekdayNames(locale, "short").map((d, i) => (
          <span key={i}>{capitalize(d)}</span>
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
              aria-label={`${formatDay(key, locale)}${list.length ? `, ${t.calendar.items(list.length)}` : ""}`}
            >
              <span className={`${styles.cellNumber} ${isToday ? styles.today : ""}`}>
                {key.endsWith("-01") && !isToday ? formatDay(key, locale, { day: "numeric", month: "short" }) : Number(key.slice(8))}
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
                {more > 0 && <span className={styles.more}>{t.calendar.more(more)}</span>}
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
