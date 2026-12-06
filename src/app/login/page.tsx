import type { Metadata } from "next";
import { AppIcon } from "@/components/ui/AppIcon";
import { CedarFillIcon } from "@/components/ui/icons";
import { LOCALES } from "@/lib/i18n/config";
import { setLocale } from "@/lib/i18n/actions";
import { getI18n } from "@/lib/i18n/server";
import { FacebookButton } from "./FacebookButton";
import styles from "./login.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.login.title };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const { locale, t } = await getI18n();

  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <AppIcon icon={CedarFillIcon} tint="var(--green)" size={84} className={styles.appIcon} />
        <h1 className={styles.title}>{t.app.name}</h1>
        <p className={styles.subtitle}>{t.login.subtitle}</p>
        <FacebookButton next={next} />
        {error && (
          <p className={styles.error} role="alert">
            {t.login.failed}
          </p>
        )}
        <p className={styles.fineprint}>
          {t.login.fineprint}
        </p>
        {/* Language can be picked before signing in, too. */}
        <form action={setLocale} className={styles.languages}>
          {LOCALES.map((l) => (
            <button
              key={l}
              type="submit"
              name="locale"
              value={l}
              lang={l}
              className={l === locale ? styles.languageActive : styles.language}
              aria-pressed={l === locale}
            >
              {t.settings.names[l]}
            </button>
          ))}
        </form>
      </div>
    </main>
  );
}
