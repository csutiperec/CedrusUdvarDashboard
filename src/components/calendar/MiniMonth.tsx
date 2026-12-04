import Link from "next/link";
import { addMonths, formatDay, localDateKey, monthGrid } from "@/lib/schedules/time";
import { Chevron } from "./CalendarToolbar";
import type { CalendarEvent, HrefFor } from "./types";
import styles from "./calendar.module.css";

/** The small month calendar from Calendar's sidebar. */
export function MiniMonth({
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
  return (
    <div className={styles.mini}>
      <div className={styles.miniHeader}>
        <span className={styles.miniTitle}>{formatDay(date, { month: "long", year: "numeric" })}</span>
        <Link href={hrefFor("day", addMonths(date, -1))} scroll={false} className={styles.miniStep} aria-label="Previous month">
          <Chevron dir="left" size={14} />
        </Link>
        <Link href={hrefFor("day", addMonths(date, 1))} scroll={false} className={styles.miniStep} aria-label="Next month">
          <Chevron dir="right" size={14} />
        </Link>
      </div>
      <div className={styles.miniGrid}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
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
              aria-label={formatDay(key)}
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
