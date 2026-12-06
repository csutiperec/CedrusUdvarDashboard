import { PendingContent, PendingScope } from "@/components/ui/PendingScope";
import type { Metadata } from "next";
import { ProblemItem } from "@/components/community/ProblemItem";
import { ReportProblemButton } from "@/components/community/ReportProblemButton";
import { Segmented } from "@/components/community/Segmented";
import styles from "@/components/community/community.module.css";
import { PageHeader } from "@/components/ui/PageHeader";
import { CommunitySwitcher } from "@/components/community/CommunitySwitcher";
import { requireUser } from "@/lib/auth";
import { getIsAdmin, getProblems } from "@/lib/community/data";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.problems.title };
}

export default async function ProblemsPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const user = await requireUser();
  const { t } = await getI18n();
  const tp = t.problems;
  const show = (await searchParams).show === "resolved" ? "resolved" : "active";
  const [problems, isAdmin] = await Promise.all([
    getProblems(user.id, show),
    getIsAdmin(user.id),
  ]);

  return (
    <div className={`${styles.page} window`}>
      <PageHeader
        app="problems"
        title={tp.title}
        subtitle={tp.subtitle}
        actions={<ReportProblemButton userId={user.id} />}
      />
      <CommunitySwitcher />

      <PendingScope>
      <Segmented
        label={tp.show}
        value={show}
        options={[
          { value: "active", label: tp.open, href: "/problems" },
          { value: "resolved", label: tp.resolved, href: "/problems?show=resolved" },
        ]}
      />

      <PendingContent>
      {problems.length ? (
        <ul className={styles.group}>
          {problems.map((p) => (
            <ProblemItem key={p.id} problem={p} viewerId={user.id} isAdmin={isAdmin} />
          ))}
        </ul>
      ) : (
        <div className={`${styles.group} ${styles.empty}`}>
          <p className={styles.emptyTitle}>
            {show === "resolved" ? tp.nothingResolved : tp.allClear}
          </p>
          <p>{show === "resolved" ? tp.fixedShowHere : tp.noOpen}</p>
        </div>
      )}
      </PendingContent>
      </PendingScope>
    </div>
  );
}
