import { cache } from "react";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, isLocale, localeFromAcceptLanguage, type Locale } from "./config";
import { getMessages } from "./messages";

/** The viewer's language: the one picked in Settings, else the browser's. Cached per request. */
export const getLocale = cache(async (): Promise<Locale> => {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
});

/** `{ locale, t }` for server components, actions and metadata. */
export async function getI18n() {
  const locale = await getLocale();
  return { locale, t: getMessages(locale) };
}
