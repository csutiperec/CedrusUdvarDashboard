export const LOCALES = ["en", "hu"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "locale";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** The BCP 47 tag used for Intl date and number formatting. */
export function intlLocale(locale: Locale): string {
  return locale === "hu" ? "hu-HU" : "en-GB";
}

/** Picks a language from an Accept-Language header: Hungarian if the browser prefers it. */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale {
  const first = header?.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("hu") ? "hu" : DEFAULT_LOCALE;
}

/** Upper-cases the first letter ("december 6." -> "December 6."), for headings. */
export function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}
