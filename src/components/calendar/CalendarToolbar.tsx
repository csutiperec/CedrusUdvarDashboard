import Link from "next/link";
import { addDays, addMonths, formatDay, localDateKey, type CalendarView } from "@/lib/schedules/time";
import { capitalize, type Locale } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import type { HrefFor } from "./types";
import styles from "./calendar.module.css";

function step(view: CalendarView, date: string, dir: 1 | -1): string {
  if (view === "month") return addMonths(date, dir);
  if (view === "week") return addDays(date, 7 * dir);
  return addDays(date, dir);
}

function Title({ view, date, locale }: { view: CalendarView; date: string; locale: Locale }) {
  // Hungarian puts the year first: "2026. december 6."
  const yearFirst = locale === "hu";
  const year = formatDay(date, locale, { year: "numeric" });
  if (view === "day") {
    const day = <strong>{capitalize(formatDay(date, locale, { day: "numeric", month: "long" }))}</strong>;
    return (
      <>
        {yearFirst ? <>{year} {day}</> : <>{day} {year}</>}
        <span className={styles.titleSub}>{capitalize(formatDay(date, locale, { weekday: "long" }))}</span>
      </>
    );
  }
  const month = <strong>{capitalize(formatDay(date, locale, { month: "long" }))}</strong>;
  return yearFirst ? <>{year} {month}</> : <>{month} {year}</>;
}

/** Title, ‹ Today › navigation and the Day/Week/Month switch, like Calendar's toolbar. */
export async function CalendarToolbar({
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
  const { locale, t } = await getI18n();
  const today = localDateKey();
  const navigable = view !== "list";
  return (
    <div className={styles.toolbar}>
      <h2 className={styles.title}>{navigable ? <Title view={view} date={date} locale={locale} /> : <strong>{t.calendar.upcoming}</strong>}</h2>

      <div className={styles.toolbarControls}>
        <nav className={styles.segmented} aria-label={t.calendar.calendarView}>
          {views.map((v) => (
            <Link
              key={v}
              href={hrefFor(v, date)}
              replace
              scroll={false}
              className={`${styles.segment} ${v === view ? styles.segmentActive : ""}`}
              aria-current={v === view ? "page" : undefined}
            >
              {t.calendar.views[v]}
            </Link>
          ))}
        </nav>

        {navigable && (
          <nav className={styles.stepper} aria-label={t.calendar.moveCalendar}>
            <Link href={hrefFor(view, step(view, date, -1))} scroll={false} className={styles.stepButton} aria-label={t.calendar.previous}>
              <Chevron dir="left" />
            </Link>
            <Link href={hrefFor(view, today)} scroll={false} className={styles.todayButton}>
              {t.common.today}
            </Link>
            <Link href={hrefFor(view, step(view, date, 1))} scroll={false} className={styles.stepButton} aria-label={t.calendar.next}>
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
