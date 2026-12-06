"use client";

import { useOptimistic, useTransition } from "react";
import { LOCALES, type Locale } from "@/lib/i18n/config";
import { setLocale } from "@/lib/i18n/actions";
import { useI18n } from "@/lib/i18n/client";
import styles from "./settings.module.css";

/** Settings-style list with a checkmark on the current language. */
export function LanguagePicker() {
  const { locale, t } = useI18n();
  const [selected, setSelected] = useOptimistic<Locale>(locale);
  const [pending, startTransition] = useTransition();

  return (
    <ul className={styles.list} role="radiogroup" aria-label={t.settings.language} aria-busy={pending || undefined}>
      {LOCALES.map((l) => (
        <li key={l}>
          <form
            action={(form) =>
              startTransition(async () => {
                setSelected(l);
                await setLocale(form);
              })
            }
          >
            <input type="hidden" name="locale" value={l} />
            <button
              type="submit"
              className={styles.row}
              role="radio"
              aria-checked={selected === l}
              lang={l}
            >
              <span className={styles.rowText}>
                <span className={styles.rowTitle}>{t.settings.names[l]}</span>
                {l !== locale && <span className={styles.rowSubtitle}>{t.settings.nativeHint[l]}</span>}
              </span>
              {selected === l && (
                <svg className={styles.check} width="18" height="18" viewBox="0 0 24 24" aria-hidden>
                  <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
