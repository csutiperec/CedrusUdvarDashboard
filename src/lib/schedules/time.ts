// Date helpers for schedules. All schedule times are in the building's
// time zone, regardless of where the viewer or the server is.
import { intlLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

export const TIME_ZONE = "Europe/Budapest";

/** "YYYY-MM-DD" of `date` in the building's time zone. */
export function localDateKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function isDateKey(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/** Add days to a "YYYY-MM-DD" key (calendar arithmetic, DST safe). */
export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/** ISO weekday (1 = Monday ... 7 = Sunday) of a "YYYY-MM-DD" key. */
export function isoWeekday(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 ? 7 : day;
}

function zoneOffsetMs(instant: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** The instant at local wall time `minutes` after midnight on `key`. */
export function zonedInstant(key: string, minutes: number): Date {
  const [y, m, d] = key.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, 0, minutes);
  let result = guess - zoneOffsetMs(new Date(guess));
  result = guess - zoneOffsetMs(new Date(result));
  return new Date(result);
}

/** "HH:MM[:SS]" to minutes after midnight. */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function formatTime(date: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatDay(
  key: string,
  locale: Locale,
  opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" },
): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { ...opts, timeZone: "UTC" }).format(new Date(`${key}T12:00:00Z`));
}

/** "Today", "Tomorrow" or a short weekday + date. */
export function relativeDay(key: string, locale: Locale): string {
  const today = localDateKey();
  const t = getMessages(locale);
  if (key === today) return t.common.today;
  if (key === addDays(today, 1)) return t.common.tomorrow;
  return formatDay(key, locale, { weekday: "short", day: "numeric", month: "short" });
}

/** Weekday names Monday first, e.g. ["Mon", ...] or ["H", "K", "Sze", ...]. */
export function weekdayNames(locale: Locale, style: "narrow" | "short" | "long"): string[] {
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) => formatDay(addDays("2024-01-01", i), locale, { weekday: style }));
}

/* ---------- Calendar helpers ---------- */

export type CalendarView = "day" | "week" | "month" | "list";

/** Monday of the week that contains `key`. */
export function startOfWeek(key: string): string {
  return addDays(key, 1 - isoWeekday(key));
}

export function startOfMonth(key: string): string {
  return `${key.slice(0, 7)}-01`;
}

/** Move by whole months, clamping the day (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(key: string, months: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(d, lastDay));
  return first.toISOString().slice(0, 10);
}

/** The 42 day keys (6 weeks, Monday first) a month grid shows for `key`'s month. */
export function monthGrid(key: string): string[] {
  const start = startOfWeek(startOfMonth(key));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function weekDays(key: string): string[] {
  const start = startOfWeek(key);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/** Minutes after local midnight of an instant, in the building's time zone. */
export function localMinutes(date: Date | string): number {
  const [h, m] = formatTime(date).split(":").map(Number);
  return h * 60 + m;
}

/** "Out Sun evening · in Mon" for a bin collection on `key`. */
export function binRoutine(key: string, locale: Locale): string {
  const t = getMessages(locale);
  const day = (k: string) => formatDay(k, locale, { weekday: t.trash.routineWeekday });
  return t.trash.routine(day(addDays(key, -1)), day(key));
}
