import Link from "next/link";
import { AppIcon } from "@/components/ui/AppIcon";
import { PageHeader } from "@/components/ui/PageHeader";
import { ChevronRightIcon, GearFillIcon } from "@/components/ui/icons";
import { intlLocale } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import type { Messages } from "@/lib/i18n/messages";
import { navGroups, navItems } from "@/components/nav/navItems";
import { requireUser } from "@/lib/auth";
import { countActiveProblems, countOpenTasks, getMyPoints } from "@/lib/community/data";
import styles from "./page.module.css";

function greeting(date: Date, t: Messages) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", timeZone: "Europe/Budapest" }).format(date),
  );
  if (hour < 12) return t.overview.morning;
  if (hour < 18) return t.overview.afternoon;
  return t.overview.evening;
}

export default async function OverviewPage() {
  const user = await requireUser();
  const { locale, t } = await getI18n();
  const descriptions = t.overview.descriptions;
  const [openTasks, activeProblems, myPoints] = await Promise.all([
    countOpenTasks(),
    countActiveProblems(),
    getMyPoints(user.id),
  ]);
  const badges: Record<string, string | undefined> = {
    "/tasks": openTasks ? t.overview.openCount(openTasks) : undefined,
    "/leaderboard": t.overview.pointsBadge(myPoints?.total_points ?? 0),
    "/problems": activeProblems ? t.overview.openCount(activeProblems) : undefined,
  };
  const now = new Date();
  const today = new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Europe/Budapest",
  }).format(now);

  return (
    <>
      <PageHeader
        eyebrow={today}
        title={t.overview.greeting(greeting(now, t), user.firstName)}
      />

      <div className={styles.sections}>
        {navGroups
          .filter((group) => group !== "Home")
          .map((group) => (
            <section key={group}>
              <h2 className={styles.sectionTitle}>{t.nav.groups[group]}</h2>
              <ul className={styles.list}>
                {navItems
                  .filter((item) => item.group === group)
                  .map(({ href, iconFill, tint }) => (
                    <li key={href}>
                      <Link href={href} className={styles.row}>
                        <AppIcon icon={iconFill} tint={tint} size={34} />
                        <span className={styles.rowText}>
                          <span className={styles.rowTitle}>{t.nav.items[href]}</span>
                          <span className={styles.rowSubtitle}>{descriptions[href]}</span>
                        </span>
                        {badges[href] && <span className={styles.detail}>{badges[href]}</span>}
                        <ChevronRightIcon className={styles.chevron} />
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
      </div>

      {/* Phones have no sidebar, so Settings (language, sign out) is reached from here. */}
      <ul className={`${styles.list} ${styles.mobileSignOut}`}>
        <li>
          <Link href="/settings" className={styles.row}>
            <AppIcon icon={GearFillIcon} tint="var(--gray)" size={34} />
            <span className={styles.rowText}>
              <span className={styles.rowTitle}>{t.settings.title}</span>
              <span className={styles.rowSubtitle}>{t.overview.settingsSubtitle}</span>
            </span>
            <ChevronRightIcon className={styles.chevron} />
          </Link>
        </li>
      </ul>
    </>
  );
}
