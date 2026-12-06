import type { Locale } from "./config";
import { en, type Messages } from "./messages/en";
import { hu } from "./messages/hu";

export type { Messages };

const all: Record<Locale, Messages> = { en, hu };

export function getMessages(locale: Locale): Messages {
  return all[locale] ?? en;
}
