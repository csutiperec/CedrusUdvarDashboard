"use client";

import { useActionState, useOptimistic, useState } from "react";
import { PinIcon } from "@/components/ui/icons";
import { problemAction } from "@/lib/community/actions";
import { timeAgo } from "@/lib/community/format";
import {
  PROBLEM_CATEGORIES,
  displayName,
  type ActionState,
  type ProblemReport,
  type ProblemStatus,
} from "@/lib/community/types";
import { AppIcon } from "@/components/ui/AppIcon";
import { ProblemFillIcon } from "@/components/ui/icons";
import { useI18n } from "@/lib/i18n/client";
import styles from "./community.module.css";

const STATUS_TINT: Record<ProblemStatus, string> = {
  open: "var(--red)",
  in_progress: "var(--orange)",
  resolved: "var(--green)",
};

const tint = (t: string) => ({ "--tint": t }) as React.CSSProperties;

/** What the report will look like once the server accepts the action, or null if it goes away. */
function predict(problem: ProblemReport, intent: string, form: FormData): ProblemReport | null {
  switch (intent) {
    case "vote":
      return problem.voted ? problem : { ...problem, voted: true, votes: problem.votes + 1 };
    case "unvote":
      return problem.voted ? { ...problem, voted: false, votes: problem.votes - 1 } : problem;
    case "delete":
      return null;
    case "open":
    case "in_progress":
      return { ...problem, status: intent, resolved_at: null };
    case "resolved":
      return {
        ...problem,
        status: "resolved",
        resolved_at: new Date().toISOString(),
        resolution_note: (form.get("note") as string) || problem.resolution_note,
      };
    default:
      return problem;
  }
}

export function ProblemItem({
  problem: serverProblem,
  viewerId,
  isAdmin,
}: {
  problem: ProblemReport;
  viewerId: string;
  isAdmin: boolean;
}) {
  const { locale, t } = useI18n();
  const tp = t.problems;
  // Votes and status changes show at once; React rolls back if the server refuses.
  const [problem, setProblem] = useOptimistic<ProblemReport | null>(serverProblem);
  const [state, action, pending] = useActionState(async (prev: ActionState, form: FormData) => {
    const intent = String(form.get("intent"));
    setProblem(predict(serverProblem, intent, form));
    if (intent === "resolved") setResolving(false);
    return problemAction(prev, form);
  }, null);
  const [resolving, setResolving] = useState(false);

  if (!problem) return null;
  const category =
    PROBLEM_CATEGORIES.find((c) => c.id === problem.category) ?? PROBLEM_CATEGORIES[4];
  const mine = problem.reported_by === viewerId;
  const canManage = mine || isAdmin;


  return (
    <li className={styles.row} id={`problem-${problem.id}`}>
      <AppIcon icon={ProblemFillIcon} tint={category.tint} size={34} />

      <div className={styles.rowMain}>
        <span className={styles.rowTitle}>{problem.title}</span>
        <span className={styles.rowMeta}>
          <span className={styles.badge} style={tint(STATUS_TINT[problem.status])}>
            {tp.status[problem.status]}
          </span>
          <span>{tp.categories[category.id]}</span>
          {problem.location && (
            <span>
              · <PinIcon size={13} className={styles.metaIcon} />
              {problem.location}
            </span>
          )}
        </span>
        {problem.description && <p className={styles.rowText}>{problem.description}</p>}
        {problem.photo_url && (
          <a href={problem.photo_url} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.photo} src={problem.photo_url} alt={tp.photoOf(problem.title)} />
          </a>
        )}
        <span className={styles.rowMeta}>
          {tp.reportedBy(mine ? null : displayName(problem.reporter, t.common.aResident), timeAgo(problem.created_at, locale))}
          {problem.resolved_at && tp.resolvedAgo(timeAgo(problem.resolved_at, locale))}
        </span>
        {problem.resolution_note && <p className={styles.note}>{problem.resolution_note}</p>}

        <form action={action}>
          <input type="hidden" name="problemId" value={problem.id} />
          {resolving ? (
            <div className={styles.inlineForm}>
              <input
                className={styles.inlineInput}
                name="note"
                maxLength={500}
                placeholder={tp.howFixed}
                aria-label={tp.resolutionNote}
                autoFocus
              />
              <button
                type="submit"
                name="intent"
                value="resolved"
                className={styles.buttonFilled}
                style={tint("var(--green)")}
                disabled={pending}
              >
                {tp.resolve}
              </button>
            </div>
          ) : (
            <div className={styles.rowActions}>
              {problem.status !== "resolved" && (
                <button
                  type="submit"
                  name="intent"
                  value={problem.voted ? "unvote" : "vote"}
                  className={`${styles.vote} ${problem.voted ? styles.voteOn : ""}`}
                  disabled={pending || mine}
                  aria-pressed={problem.voted}
                  title={mine ? tp.youReported : tp.noticedToo}
                >
                  {tp.meToo(problem.votes + (mine ? 1 : 0))}
                </button>
              )}
              {canManage && problem.status === "open" && (
                <button
                  type="submit"
                  name="intent"
                  value="in_progress"
                  className={styles.buttonTinted}
                  style={tint("var(--orange)")}
                  disabled={pending}
                >
                  {tp.inProgress}
                </button>
              )}
              {canManage && problem.status !== "resolved" && (
                <button
                  type="button"
                  className={styles.buttonTinted}
                  style={tint("var(--green)")}
                  onClick={() => setResolving(true)}
                >
                  {tp.status.resolved}
                </button>
              )}
              {canManage && problem.status === "resolved" && (
                <button
                  type="submit"
                  name="intent"
                  value="open"
                  className={styles.buttonTinted}
                  disabled={pending}
                >
                  {tp.reopen}
                </button>
              )}
              {canManage && (
                <button
                  type="submit"
                  name="intent"
                  value="delete"
                  className={styles.buttonPlain}
                  style={tint("var(--red)")}
                  disabled={pending}
                  onClick={(e) => {
                    if (!window.confirm(tp.confirmDelete)) e.preventDefault();
                  }}
                >
                  {tp.delete}
                </button>
              )}
            </div>
          )}
        </form>

        {!pending && state?.error && (
          <span className={styles.error} role="alert">
            {state.error}
          </span>
        )}
      </div>
    </li>
  );
}
