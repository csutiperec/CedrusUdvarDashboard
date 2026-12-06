import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import Link from "next/link";
import { DeleteAccountButton } from "@/components/settings/DeleteAccountButton";
import { LanguagePicker } from "@/components/settings/LanguagePicker";
import styles from "@/components/settings/settings.module.css";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.settings.title };
}

export default async function SettingsPage() {
  const user = await requireUser();
  const { t } = await getI18n();

  return (
    <div className="window">
      <PageHeader app="settings" title={t.settings.title} />

      <div className={styles.sections}>
        <section>
          <h2 className={styles.sectionTitle}>{t.settings.language}</h2>
          <LanguagePicker />
          <p className={styles.footnote}>{t.settings.languageFootnote}</p>
        </section>

        <section>
          <h2 className={styles.sectionTitle}>{t.settings.account}</h2>
          <ul className={styles.list}>
            <li>
              <div className={styles.row}>
                <span className={styles.rowText}>
                  <span className={styles.rowTitle}>{user.name}</span>
                  <span className={styles.rowSubtitle}>Facebook</span>
                </span>
              </div>
            </li>
            <li>
              <form action="/auth/signout" method="post">
                <button type="submit" className={`${styles.row} ${styles.destructive}`}>
                  {t.common.signOut}
                </button>
              </form>
            </li>
          </ul>
        </section>

        <section>
          <DeleteAccountButton />
        </section>

        <nav className={styles.links}>
          <Link href="/privacy">{t.settings.privacy}</Link>
          <Link href="/data-deletion">{t.settings.dataDeletion}</Link>
        </nav>
      </div>
    </div>
  );
}
