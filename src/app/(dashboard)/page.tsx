import Link from "next/link";
import type { ReactNode } from "react";
import { AppIcon, APP_FOR_HREF, type AppKey } from "@/components/ui/AppIcon";
import { Avatar } from "@/components/ui/Avatar";
import { requireUser } from "@/lib/auth";
import { getLeaderboard, getProblems, getTasks } from "@/lib/community/data";
import { PROBLEM_CATEGORIES } from "@/lib/community/types";
import { getI18n } from "@/lib/i18n/server";
import type { Messages } from "@/lib/i18n/messages";
import { getMyUpcomingBookings, getTrashRota } from "@/lib/schedules/data";
import { formatTime, localDateKey, relativeDay } from "@/lib/schedules/time";
import { displayName } from "@/lib/schedules/types";
import styles from "./page.module.css";

function greeting(date: Date, t: Messages) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", timeZone: "Europe/Budapest" }).format(date),
  );
  if (hour < 12) return t.overview.morning;
  if (hour < 18) return t.overview.afternoon;
  return t.overview.evening;
}

/** An iCloud.com-style widget: app icon and title in a tinted header band, content below. */
function Widget({
  app,
  href,
  title,
  subtitle,
  seeAll,
  span = 1,
  children,
}: {
  app: AppKey;
  href: string;
  title: string;
  subtitle: string;
  seeAll: string;
  span?: 1 | 2 | 3;
  children: ReactNode;
}) {
  return (
    <section className={`${styles.widget} ${styles[`span${span}`]}`}>
      <Link href={href} className={styles.widgetHead}>
        <AppIcon app={app} size={44} />
        <span className={styles.widgetTitles}>
          <span className={styles.widgetTitle}>{title}</span>
          <span className={styles.widgetSubtitle}>{subtitle}</span>
        </span>
      </Link>
      <div className={styles.widgetBody}>{children}</div>
      <Link href={href} className={styles.more} aria-label={seeAll} title={seeAll}>
        •••
      </Link>
    </section>
  );
}

function Row({
  href,
  lead,
  title,
  detail,
  trailing,
}: {
  href: string;
  lead?: ReactNode;
  title: string;
  detail?: string;
  trailing?: ReactNode;
}) {
  return (
    <li className={styles.item}>
      <Link href={href} className={styles.row}>
        {lead}
        <span className={styles.rowText}>
          <span className={styles.rowTitle}>{title}</span>
          {detail && <span className={styles.rowDetail}>{detail}</span>}
        </span>
        {trailing && <span className={styles.rowTrailing}>{trailing}</span>}
      </Link>
    </li>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className={styles.empty}>{children}</p>;
}

export default async function OverviewPage() {
  const user = await requireUser();
  const { locale, t } = await getI18n();
  const o = t.overview;
  const [tasks, problems, board, pool, grill, rota] = await Promise.all([
    getTasks(),
    getProblems(user.id, "active"),
    getLeaderboard(),
    getMyUpcomingBookings("pool", user.id),
    getMyUpcomingBookings("grill", user.id),
    getTrashRota(2),
  ]);

  const openTasks = tasks.active.filter((task) => task.status === "open");
  const rank = board.findIndex((r) => r.user_id === user.id);
  const me = rank >= 0 ? board[rank] : null;
  const bookingDay = (iso: string) => relativeDay(localDateKey(new Date(iso)), locale);
  const nameOf = (n: string | null | undefined, id?: string) =>
    id === user.id ? t.common.you : displayName({ id: id ?? "", full_name: n ?? null, avatar_url: null }, t.common.aResident);

  const apps = ["/pool", "/grill", "/trash", "/tasks", "/leaderboard", "/problems", "/settings"];

  return (
    <div className={styles.grid}>
      {/* Profile, like iCloud's account card. */}
      <section className={`${styles.profile} ${styles.span1}`}>
        <span className={styles.halo}>
          <Avatar name={user.name} src={user.avatarUrl} size={120} />
        </span>
        <p className={styles.hello}>{greeting(new Date(), t)}</p>
        <h1 className={styles.name}>{user.firstName}</h1>
        <p className={styles.place}>{t.app.name}</p>
        <p className={styles.points}>
          {o.pointsBadge(me?.total_points ?? 0)}
          {me && <span className={styles.rank}> · {o.rank(rank + 1)}</span>}
        </p>
      </section>

      <Widget
        app="tasks"
        href="/tasks"
        title={t.nav.items["/tasks"]}
        subtitle={openTasks.length ? o.openCount(openTasks.length) : o.descriptions["/tasks"]}
        seeAll={o.seeAll}
        span={2}
      >
        {openTasks.length ? (
          <ul className={`${styles.list} ${styles.twoColumns}`}>
            {openTasks.slice(0, 6).map((task) => (
              <Row
                key={task.id}
                href={`/tasks#task-${task.id}`}
                lead={<span className={styles.ring} />}
                title={task.title}
                detail={nameOf(task.creator?.full_name, task.created_by)}
                trailing={`${task.points} ${t.common.pts}`}
              />
            ))}
          </ul>
        ) : (
          <Empty>{t.tasks.noOpenTasks}</Empty>
        )}
      </Widget>

      <Widget
        app="trash"
        href="/trash"
        title={t.trash.title}
        subtitle={o.nextJobs}
        seeAll={o.seeAll}
        span={2}
      >
        <ul className={`${styles.list} ${styles.twoColumns}`}>
          {rota.slice(0, 6).map((job) => (
            <Row
              key={`${job.date}/${job.kind}`}
              href={`/trash?view=day&date=${job.date}`}
              lead={<span className={`${styles.bar} ${job.duty ? "" : styles.barOpen}`} />}
              title={t.trash.labels[job.label] ?? job.label}
              detail={t.trash.when(t.trash.task[job.kind], relativeDay(job.date, locale), job.kind === "out")}
              trailing={job.duty ? nameOf(job.duty.profile?.full_name, job.duty.user_id) : t.trash.open}
            />
          ))}
        </ul>
      </Widget>

      <Widget
        app="pool"
        href="/pool"
        title={t.amenities.names.pool}
        subtitle={pool.length ? o.upcoming(pool.length) : o.descriptions["/pool"]}
        seeAll={o.seeAll}
      >
        {pool.length ? (
          <ul className={styles.list}>
            {pool.slice(0, 3).map((b) => (
              <Row
                key={b.id}
                href={`/pool?view=day&date=${localDateKey(new Date(b.starts_at))}`}
                lead={<span className={styles.bar} style={{ background: "var(--cyan)" }} />}
                title={bookingDay(b.starts_at)}
                detail={b.guests ? t.amenities.guests(b.guests) : t.amenities.allDay}
              />
            ))}
          </ul>
        ) : (
          <Empty>{o.noBookings}</Empty>
        )}
      </Widget>

      <Widget
        app="grill"
        href="/grill"
        title={t.amenities.names.grill}
        subtitle={grill.length ? o.upcoming(grill.length) : o.descriptions["/grill"]}
        seeAll={o.seeAll}
      >
        {grill.length ? (
          <ul className={styles.list}>
            {grill.slice(0, 3).map((b) => (
              <Row
                key={b.id}
                href={`/grill?view=day&date=${localDateKey(new Date(b.starts_at))}`}
                lead={<span className={styles.bar} style={{ background: "var(--orange)" }} />}
                title={bookingDay(b.starts_at)}
                detail={`${formatTime(b.starts_at)}–${formatTime(b.ends_at)}`}
              />
            ))}
          </ul>
        ) : (
          <Empty>{o.noBookings}</Empty>
        )}
      </Widget>

      <Widget
        app="leaderboard"
        href="/leaderboard"
        title={t.leaderboard.title}
        subtitle={o.descriptions["/leaderboard"]}
        seeAll={o.seeAll}
      >
        {board.length ? (
          <ul className={styles.list}>
            {board.slice(0, 3).map((r, i) => (
              <Row
                key={r.user_id}
                href="/leaderboard"
                lead={<span className={styles.place1}>{i + 1}</span>}
                title={nameOf(r.full_name, r.user_id)}
                trailing={o.pointsBadge(r.total_points)}
              />
            ))}
          </ul>
        ) : (
          <Empty>{t.leaderboard.noPoints(false)}</Empty>
        )}
      </Widget>

      {/* App launcher, like iCloud's grid of app icons. */}
      <section className={`${styles.launcher} ${styles.span1}`} aria-label={o.apps}>
        {apps.map((href) => (
          <Link key={href} href={href} className={styles.app}>
            <AppIcon app={APP_FOR_HREF[href]} size={56} />
            <span className={styles.appLabel}>{t.nav.items[href]}</span>
          </Link>
        ))}
      </section>

      <Widget
        app="problems"
        href="/problems"
        title={t.problems.title}
        subtitle={problems.length ? o.openCount(problems.length) : o.descriptions["/problems"]}
        seeAll={o.seeAll}
        span={3}
      >
        {problems.length ? (
          <ul className={`${styles.list} ${styles.threeColumns}`}>
            {problems.slice(0, 6).map((p) => {
              const category = PROBLEM_CATEGORIES.find((c) => c.id === p.category) ?? PROBLEM_CATEGORIES[4];
              return (
                <Row
                  key={p.id}
                  href={`/problems#problem-${p.id}`}
                  lead={<span className={styles.dot} style={{ background: category.tint }} />}
                  title={p.title}
                  detail={`${t.problems.status[p.status]} · ${t.problems.categories[p.category]}`}
                  trailing={p.votes ? `+${p.votes}` : undefined}
                />
              );
            })}
          </ul>
        ) : (
          <Empty>{t.problems.noOpen}</Empty>
        )}
      </Widget>
    </div>
  );
}
