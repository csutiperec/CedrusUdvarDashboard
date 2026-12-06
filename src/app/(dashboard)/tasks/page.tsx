import type { Metadata } from "next";
import Link from "next/link";
import { NewTaskButton } from "@/components/community/NewTaskButton";
import { TaskItem } from "@/components/community/TaskItem";
import styles from "@/components/community/community.module.css";
import { PageHeader } from "@/components/ui/PageHeader";
import { CommunitySwitcher } from "@/components/community/CommunitySwitcher";
import { requireUser } from "@/lib/auth";
import { getIsAdmin, getMyPoints, getTasks } from "@/lib/community/data";
import { todayKey } from "@/lib/community/format";
import type { CommunityTask } from "@/lib/community/types";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.tasks.title };
}

function Section({
  title,
  tasks,
  empty,
  footnote,
  ...itemProps
}: {
  title: string;
  tasks: CommunityTask[];
  empty?: React.ReactNode;
  footnote?: string;
  viewerId: string;
  isAdmin: boolean;
  today: string;
}) {
  if (!tasks.length && !empty) return null;
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionHeader}>
        {title}
        {tasks.length > 0 && <span>{tasks.length}</span>}
      </h2>
      {tasks.length ? (
        <ul className={styles.group}>
          {tasks.map((t) => (
            <TaskItem key={t.id} task={t} {...itemProps} />
          ))}
        </ul>
      ) : (
        <div className={`${styles.group} ${styles.empty}`}>{empty}</div>
      )}
      {footnote && <p className={styles.footnote}>{footnote}</p>}
    </section>
  );
}

export default async function TasksPage() {
  const user = await requireUser();
  const { t } = await getI18n();
  const tt = t.tasks;
  const [{ active, done }, isAdmin, me] = await Promise.all([
    getTasks(),
    getIsAdmin(user.id),
    getMyPoints(user.id),
  ]);
  const today = todayKey();
  const itemProps = { viewerId: user.id, isAdmin, today };

  const toReview = active.filter(
    (t) => t.status === "submitted" && (t.created_by === user.id || isAdmin) && t.claimed_by !== user.id,
  );
  const mine = active.filter((t) => t.claimed_by === user.id);
  const open = active.filter((t) => t.status === "open");
  const inProgress = active.filter(
    (t) => t.status !== "open" && t.claimed_by !== user.id && !toReview.includes(t),
  );

  return (
    <div className={`${styles.page} window`}>
      <PageHeader
        app="tasks"
        title={tt.title}
        subtitle={tt.subtitle}
        actions={<NewTaskButton today={today} />}
      />
      <CommunitySwitcher />

      <div className={styles.stats}>
        <Link href="/leaderboard" className={styles.stat}>
          <span className={styles.statLabel}>{tt.yourPoints}</span>
          <span className={styles.statValue} style={{ color: "var(--accent)" }}>
            {me?.total_points ?? 0}
          </span>
        </Link>
        <div className={styles.stat}>
          <span className={styles.statLabel}>{tt.thisMonth}</span>
          <span className={styles.statValue}>{me?.month_points ?? 0}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>{tt.tasksDone}</span>
          <span className={styles.statValue}>{me?.tasks_done ?? 0}</span>
        </div>
      </div>

      <Section
        title={tt.needsConfirmation}
        tasks={toReview}
        footnote={tt.confirmFootnote}
        {...itemProps}
      />
      <Section title={tt.youreWorkingOn} tasks={mine} {...itemProps} />
      <Section
        title={tt.openTasks}
        tasks={open}
        empty={
          <>
            <p className={styles.emptyTitle}>{tt.noOpenTasks}</p>
            <p>{tt.noOpenTasksHint}</p>
          </>
        }
        {...itemProps}
      />
      <Section title={tt.inProgress} tasks={inProgress} {...itemProps} />
      <Section title={tt.recentlyCompleted} tasks={done} {...itemProps} />
    </div>
  );
}
