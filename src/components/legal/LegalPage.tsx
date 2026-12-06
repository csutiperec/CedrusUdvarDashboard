import Link from "next/link";
import { AppIcon } from "@/components/ui/AppIcon";
import { PageHeader } from "@/components/ui/PageHeader";
import { LOCALES, capitalize, intlLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getLocale } from "@/lib/i18n/server";
import { LEGAL } from "@/lib/legal";
import styles from "./legal.module.css";

export type LegalSection = { title: string; paragraphs?: string[]; items?: string[] };

/** The page's language: `?lang=hu` wins (handy for links), else the viewer's. */
export async function legalLocale(lang: string | undefined): Promise<Locale> {
  return isLocale(lang) ? lang : getLocale();
}

/** Fills in the operator's name. */
function fill(text: string): string {
  return text.replaceAll("{operator}", LEGAL.operator);
}

/**
 * A public, signed-out page (privacy policy, data deletion) in the app's
 * window style: header band, then plain sections.
 */
export function LegalPage({
  locale,
  path,
  title,
  intro,
  sections,
  numbered,
}: {
  locale: Locale;
  path: string;
  title: string;
  intro: string;
  sections: readonly LegalSection[];
  /** Show `items` of the first section as numbered steps. */
  numbered?: boolean;
}) {
  const t = getMessages(locale);
  const updated = capitalize(
    new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "long", timeZone: "UTC" }).format(
      new Date(LEGAL.lastUpdated),
    ),
  );

  return (
    <main className={styles.page} lang={locale}>
      <div className={styles.top}>
        <Link href="/" className={styles.back}>
          <AppIcon app="cedar" size={28} />
          {t.legal.backToApp}
        </Link>
        <nav className={styles.languages} aria-label={t.settings.language}>
          {LOCALES.map((l) => (
            <Link
              key={l}
              href={`${path}?lang=${l}`}
              lang={l}
              className={l === locale ? styles.languageActive : styles.language}
              aria-current={l === locale ? "page" : undefined}
            >
              {t.settings.names[l]}
            </Link>
          ))}
        </nav>
      </div>

      <article className="window">
        <PageHeader app="cedar" eyebrow={t.app.name} title={title} subtitle={t.legal.lastUpdated(updated)} />
        <div className={styles.body}>
          <p className={styles.intro}>{fill(intro)}</p>
          {sections.map((s, i) => {
            const List = numbered && i === 0 ? "ol" : "ul";
            return (
              <section key={s.title} className={styles.section}>
                <h2 className={styles.heading}>{s.title}</h2>
                {s.items && (
                  <List className={styles.list}>
                    {s.items.map((item) => (
                      <li key={item}>{fill(item)}</li>
                    ))}
                  </List>
                )}
                {s.paragraphs?.map((p) => <p key={p}>{fill(p)}</p>)}
              </section>
            );
          })}
        </div>
      </article>

      <footer className={styles.footer}>
        <Link href={`/privacy?lang=${locale}`}>{t.legal.privacyTitle}</Link>
        <span aria-hidden>·</span>
        <Link href={`/data-deletion?lang=${locale}`}>{t.legal.deletionTitle}</Link>
      </footer>
    </main>
  );
}
