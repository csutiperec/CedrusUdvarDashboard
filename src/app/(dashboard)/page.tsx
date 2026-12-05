import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { ChevronRightIcon } from "@/components/ui/icons";
import { navGroups, navItems } from "@/components/nav/navItems";
import { requireUser } from "@/lib/auth";
import { countActiveProblems, countOpenTasks, getMyPoints } from "@/lib/community/data";
import styles from "./page.module.css";

const descriptions: Record<string, string> = {
  "/pool": "Book a swim slot",
  "/grill": "Book the shared grill",
  "/trash": "Whose turn it is",
  "/tasks": "Help out, earn points",
  "/leaderboard": "Who helped the most",
  "/problems": "Something broken or unsafe",
};

function greeting(date: Date) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", timeZone: "Europe/Budapest" }).format(date),
  );
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function OverviewPage() {
  const user = await requireUser();
  const [openTasks, activeProblems, myPoints] = await Promise.all([
    countOpenTasks(),
    countActiveProblems(),
    getMyPoints(user.id),
  ]);
  const badges: Record<string, string | undefined> = {
    "/tasks": openTasks ? `${openTasks} open` : undefined,
    "/leaderboard": `${myPoints?.total_points ?? 0} pts`,
    "/problems": activeProblems ? `${activeProblems} open` : undefined,
  };
  const now = new Date();
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Europe/Budapest",
  }).format(now);

  return (
    <>
      <PageHeader
        eyebrow={today}
        title={`${greeting(now)}, ${user.firstName}`}
      />

      <div className={styles.sections}>
        {navGroups
          .filter((group) => group !== "Home")
          .map((group) => (
            <section key={group}>
              <h2 className={styles.sectionTitle}>{group}</h2>
              <ul className={styles.list}>
                {navItems
                  .filter((item) => item.group === group)
                  .map(({ href, label, icon: Icon, tint }) => (
                    <li key={href}>
                      <Link href={href} className={styles.row}>
                        <span className={styles.iconTile} style={{ background: tint }}>
                          <Icon size={19} strokeWidth={2} />
                        </span>
                        <span className={styles.rowText}>
                          <span className={styles.rowTitle}>{label}</span>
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

      {/* Phones have no sidebar, so the account action lives here, Settings-style. */}
      <form action="/auth/signout" method="post" className={styles.mobileSignOut}>
        <button type="submit" className={styles.signOutButton}>
          Sign out
        </button>
      </form>
    </>
  );
}
