import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { ChevronRightIcon } from "@/components/ui/icons";
import { navGroups, navItems } from "@/components/nav/navItems";
import { requireUser } from "@/lib/auth";
import { countActiveProblems, countOpenTasks, getMyPoints } from "@/lib/community/data";
import styles from "./page.module.css";

const descriptions: Record<string, { text: string; action: string }> = {
  "/pool": { text: "Reserve a swim slot at the courtyard pool.", action: "Book a slot" },
  "/grill": { text: "Reserve the shared grill for a barbecue.", action: "Book a slot" },
  "/trash": { text: "See whose turn it is to take the bins out.", action: "View rota" },
  "/tasks": { text: "Pick up a job for the community and earn points.", action: "See tasks" },
  "/leaderboard": { text: "See who has helped out the most.", action: "View ranking" },
  "/problems": { text: "Report something broken, dirty or unsafe.", action: "Report a problem" },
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
        actions={
          <form action="/auth/signout" method="post" className={styles.mobileSignOut}>
            <button type="submit" className={styles.signOutButton}>
              Sign out
            </button>
          </form>
        }
      />

      {navGroups
        .filter((group) => group !== "Home")
        .map((group) => (
          <section key={group} className={styles.section}>
            <h2 className={styles.sectionTitle}>{group}</h2>
            <div className={styles.grid}>
              {navItems
                .filter((item) => item.group === group)
                .map(({ href, label, icon: Icon, tint }) => (
                  <Link key={href} href={href}>
                    <Card interactive className={styles.tile}>
                      <div className={styles.tileTop}>
                        <span className={styles.iconTile} style={{ background: tint }}>
                          <Icon size={26} />
                        </span>
                        {badges[href] ? (
                          <span className={styles.tileBadge}>{badges[href]}</span>
                        ) : (
                          <ChevronRightIcon className={styles.chevron} />
                        )}
                      </div>
                      <div>
                        <h3 className={styles.tileTitle}>{label}</h3>
                        <p className={styles.tileText}>{descriptions[href].text}</p>
                      </div>
                      <span className={styles.tileAction} style={{ color: tint }}>
                        {descriptions[href].action}
                      </span>
                    </Card>
                  </Link>
                ))}
            </div>
          </section>
        ))}
    </>
  );
}
