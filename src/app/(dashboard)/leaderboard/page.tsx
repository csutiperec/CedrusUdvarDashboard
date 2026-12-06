import { PendingContent, PendingScope } from "@/components/ui/PendingScope";
import type { Metadata } from "next";
import { Segmented } from "@/components/community/Segmented";
import styles from "@/components/community/community.module.css";
import { Avatar } from "@/components/ui/Avatar";
import { PageHeader } from "@/components/ui/PageHeader";
import { CommunitySwitcher } from "@/components/community/CommunitySwitcher";
import { requireUser } from "@/lib/auth";
import { getLeaderboard } from "@/lib/community/data";
import { monthName } from "@/lib/community/format";
import { displayName, type LeaderboardRow } from "@/lib/community/types";
import { capitalize } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.leaderboard.title };
}

const MEDALS = ["#f5b800", "#a1a1aa", "#c8773a"]; // gold, silver, bronze

type Ranked = LeaderboardRow & { rank: number; score: number };

/** Standard competition ranking: ties share a rank (1, 2, 2, 4). */
function rank(rows: LeaderboardRow[], period: "month" | "all"): Ranked[] {
  const scored = rows
    .map((r) => ({ ...r, score: period === "month" ? r.month_points : r.total_points }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || (a.full_name ?? "").localeCompare(b.full_name ?? ""));
  let last = Number.NaN;
  let lastRank = 0;
  return scored.map((r, i) => {
    if (r.score !== last) lastRank = i + 1;
    last = r.score;
    return { ...r, rank: lastRank };
  });
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const user = await requireUser();
  const { locale, t } = await getI18n();
  const tl = t.leaderboard;
  const name = (r: LeaderboardRow) => displayName(r, t.common.aResident);
  const period = (await searchParams).period === "all" ? "all" : "month";
  const rows = rank(await getLeaderboard(), period);
  const me = rows.find((r) => r.user_id === user.id);
  const podium = rows.slice(0, 3);
  // Show the podium as 2nd, 1st, 3rd, like a real one.
  const podiumOrder = podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;

  return (
    <div className={`${styles.page} window`}>
      <PageHeader
        app="leaderboard"
        title={tl.title}
        subtitle={me ? tl.youAre(me.rank, me.score, period === "month") : tl.pointsFrom}
      />
      <CommunitySwitcher />

      <PendingScope>
      <Segmented
        label={tl.period}
        value={period}
        options={[
          { value: "month", label: capitalize(monthName(locale)), href: "/leaderboard" },
          { value: "all", label: tl.allTime, href: "/leaderboard?period=all" },
        ]}
      />

      <PendingContent>
      {rows.length === 0 ? (
        <div className={`${styles.group} ${styles.empty}`}>
          <p className={styles.emptyTitle}>{tl.noPoints(period === "month")}</p>
          <p>{tl.finishToGetOn}</p>
        </div>
      ) : (
        <>
          <div className={styles.podium}>
            {podiumOrder.map((r) => (
              <div
                key={r.user_id}
                className={`${styles.podiumSpot} ${r.rank === 1 ? styles.podiumFirst : ""}`}
              >
                <span className={styles.podiumAvatar}>
                  <Avatar
                    name={name(r)}
                    src={r.avatar_url}
                    size={r.rank === 1 ? 64 : 52}
                  />
                  <span className={styles.medal} style={{ background: MEDALS[r.rank - 1] ?? MEDALS[2] }}>
                    {r.rank}
                  </span>
                </span>
                <span className={styles.podiumName}>
                  {r.user_id === user.id ? t.common.you : name(r)}
                </span>
                <span className={styles.podiumPoints}>
                  {r.score}
                  <span className={styles.scoreUnit}>{t.common.pts}</span>
                </span>
              </div>
            ))}
          </div>

          {rows.length > 3 && (
            <ol className={styles.group}>
              {rows.slice(3).map((r) => (
                <li
                  key={r.user_id}
                  className={`${styles.row} ${styles.rowCenter} ${
                    r.user_id === user.id ? styles.rowHighlight : ""
                  }`}
                >
                  <span className={styles.rank}>{r.rank}</span>
                  <Avatar name={name(r)} src={r.avatar_url} size={36} />
                  <div className={styles.rowMain}>
                    <span className={styles.rowTitle}>
                      {r.user_id === user.id ? t.common.you : name(r)}
                    </span>
                    <span className={styles.rowMeta}>
                      {tl.tasksDoneTotal(r.tasks_done)}
                    </span>
                  </div>
                  <span className={styles.score}>
                    {r.score}
                    <span className={styles.scoreUnit}>{t.common.pts}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      {!me && rows.length > 0 && (
        <p className={styles.footnote}>{tl.notOnBoard}</p>
      )}
      </PendingContent>
      </PendingScope>
    </div>
  );
}
