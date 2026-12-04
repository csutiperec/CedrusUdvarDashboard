import Link from "next/link";
import { addDays, addMonths, formatDay, localDateKey, type CalendarView } from "@/lib/schedules/time";
import type { HrefFor } from "./types";
import styles from "./calendar.module.css";

const LABELS: Record<CalendarView, string> = { day: "Day", week: "Week", month: "Month", list: "List" };

function step(view: CalendarView, date: string, dir: 1 | -1): string {
  if (view === "month") return addMonths(date, dir);
  if (view === "week") return addDays(date, 7 * dir);
  return addDays(date, dir);
}

function Title({ view, date }: { view: CalendarView; date: string }) {
  if (view === "day") {
    return (
      <>
        <strong>{formatDay(date, { day: "numeric", month: "long" })}</strong>{" "}
        {formatDay(date, { year: "numeric" })}
        <span className={styles.titleSub}>{formatDay(date, { weekday: "long" })}</span>
      </>
    );
  }
  return (
    <>
      <strong>{formatDay(date, { month: "long" })}</strong> {formatDay(date, { year: "numeric" })}
    </>
  );
}

/** Title, ‹ Today › navigation and the Day/Week/Month switch, like Calendar's toolbar. */
export function CalendarToolbar({
  view,
  date,
  views,
  hrefFor,
}: {
  view: CalendarView;
  date: string;
  views: CalendarView[];
  hrefFor: HrefFor;
}) {
  const today = localDateKey();
  const navigable = view !== "list";
  return (
    <div className={styles.toolbar}>
      <h2 className={styles.title}>{navigable ? <Title view={view} date={date} /> : <strong>Upcoming</strong>}</h2>

      <div className={styles.toolbarControls}>
        <nav className={styles.segmented} aria-label="Calendar view">
          {views.map((v) => (
            <Link
              key={v}
              href={hrefFor(v, date)}
              replace
              scroll={false}
              className={`${styles.segment} ${v === view ? styles.segmentActive : ""}`}
              aria-current={v === view ? "page" : undefined}
            >
              {LABELS[v]}
            </Link>
          ))}
        </nav>

        {navigable && (
          <nav className={styles.stepper} aria-label="Move calendar">
            <Link href={hrefFor(view, step(view, date, -1))} scroll={false} className={styles.stepButton} aria-label="Previous">
              <Chevron dir="left" />
            </Link>
            <Link href={hrefFor(view, today)} scroll={false} className={styles.todayButton}>
              Today
            </Link>
            <Link href={hrefFor(view, step(view, date, 1))} scroll={false} className={styles.stepButton} aria-label="Next">
              <Chevron dir="right" />
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}

export function Chevron({ dir, size = 16 }: { dir: "left" | "right"; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}
