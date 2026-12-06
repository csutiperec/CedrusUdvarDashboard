import Link from "next/link";
import { addMonths, formatDay, localDateKey, monthGrid, weekdayNames } from "@/lib/schedules/time";
import { capitalize } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { Chevron } from "./CalendarToolbar";
import type { CalendarEvent, HrefFor } from "./types";
import styles from "./calendar.module.css";

/** The small month calendar from Calendar's sidebar. */
export async function MiniMonth({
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
  return (
    <div className={styles.mini}>
      <div className={styles.miniHeader}>
        <span className={styles.miniTitle}>{capitalize(formatDay(date, locale, { month: "long", year: "numeric" }))}</span>
        <Link href={hrefFor("day", addMonths(date, -1))} scroll={false} className={styles.miniStep} aria-label={t.calendar.previousMonth}>
          <Chevron dir="left" size={14} />
        </Link>
        <Link href={hrefFor("day", addMonths(date, 1))} scroll={false} className={styles.miniStep} aria-label={t.calendar.nextMonth}>
          <Chevron dir="right" size={14} />
        </Link>
      </div>
      <div className={styles.miniGrid}>
        {weekdayNames(locale, "narrow").map((d, i) => (
          <span key={i} className={styles.miniWeekday}>
            {d}
          </span>
        ))}
        {monthGrid(date).map((key) => {
          const list = events.get(key) ?? [];
          const mine = list.some((e) => e.mine);
          return (
            <Link
              key={key}
              href={hrefFor("day", key)}
              scroll={false}
              className={[
                styles.miniDay,
                key.slice(0, 7) !== month && styles.miniOutside,
                key === today && styles.miniToday,
                key === date && styles.miniSelected,
              ]
                .filter(Boolean)
                .join(" ")}
              aria-label={formatDay(key, locale)}
              aria-current={key === date ? "date" : undefined}
            >
              {Number(key.slice(8))}
              <span className={list.length ? (mine ? styles.miniDotMine : styles.miniDot) : styles.miniDotNone} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
