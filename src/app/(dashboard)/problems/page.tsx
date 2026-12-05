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

export const metadata: Metadata = { title: "Problems" };

export default async function ProblemsPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const user = await requireUser();
  const show = (await searchParams).show === "resolved" ? "resolved" : "active";
  const [problems, isAdmin] = await Promise.all([
    getProblems(user.id, show),
    getIsAdmin(user.id),
  ]);

  return (
    <div className={styles.page}>
      <CommunitySwitcher />
      <PageHeader
        title="Problems"
        subtitle="Something broken, dirty or unsafe? Let everyone know."
        actions={<ReportProblemButton userId={user.id} />}
      />

      <PendingScope>
      <Segmented
        label="Show"
        value={show}
        options={[
          { value: "active", label: "Open", href: "/problems" },
          { value: "resolved", label: "Resolved", href: "/problems?show=resolved" },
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
            {show === "resolved" ? "Nothing resolved yet" : "All clear"}
          </p>
          <p>{show === "resolved" ? "Fixed problems show up here." : "No open problems right now."}</p>
        </div>
      )}
      </PendingContent>
      </PendingScope>
    </div>
  );
}
