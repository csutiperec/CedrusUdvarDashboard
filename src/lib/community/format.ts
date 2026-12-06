import { intlLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

const TZ = "Europe/Budapest";

/** "5 min ago", "yesterday", "3 days ago"; older dates as "12 Nov". */
export function timeAgo(iso: string, locale: Locale, now = new Date()): string {
  const seconds = Math.round((new Date(iso).getTime() - now.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: "auto" });
  const abs = Math.abs(seconds);
  if (abs < 60) return getMessages(locale).time.justNow;
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), "hour");
  if (abs < 7 * 86400) return rtf.format(Math.round(seconds / 86400), "day");
  return shortDate(iso, locale);
}

export function shortDate(isoOrDate: string, locale: Locale): string {
  // Plain dates ("2026-12-24") are calendar days, not instants.
  const value = /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate) ? `${isoOrDate}T12:00:00Z` : isoOrDate;
  return new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", timeZone: TZ }).format(
    new Date(value),
  );
}

export function todayKey(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

export function monthName(locale: Locale, now = new Date()): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { month: "long", timeZone: TZ }).format(now);
}
