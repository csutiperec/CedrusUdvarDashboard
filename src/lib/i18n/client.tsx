"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { getMessages } from "./messages";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** Hands the server-chosen language to client components. */
export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

/** `{ locale, t }` for client components. */
export function useI18n() {
  const locale = useContext(LocaleContext);
  return { locale, t: getMessages(locale) };
}
