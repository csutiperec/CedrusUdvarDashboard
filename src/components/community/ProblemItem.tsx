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
import { ProblemIcon } from "@/components/ui/icons";
import styles from "./community.module.css";

const STATUS: Record<ProblemStatus, { label: string; tint: string }> = {
  open: { label: "Open", tint: "var(--red)" },
  in_progress: { label: "In progress", tint: "var(--orange)" },
  resolved: { label: "Resolved", tint: "var(--green)" },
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
  const status = STATUS[problem.status];

  return (
    <li className={styles.row}>
      <span className={styles.categoryTile} style={{ background: category.tint }} aria-hidden>
        <ProblemIcon size={20} />
      </span>

      <div className={styles.rowMain}>
        <span className={styles.rowTitle}>{problem.title}</span>
        <span className={styles.rowMeta}>
          <span className={styles.badge} style={tint(status.tint)}>
            {status.label}
          </span>
          <span>{category.label}</span>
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
            <img className={styles.photo} src={problem.photo_url} alt={`Photo: ${problem.title}`} />
          </a>
        )}
        <span className={styles.rowMeta}>
          Reported by {mine ? "you" : displayName(problem.reporter)} · {timeAgo(problem.created_at)}
          {problem.resolved_at && <> · resolved {timeAgo(problem.resolved_at)}</>}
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
                placeholder="How was it fixed? (optional)"
                aria-label="Resolution note"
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
                Resolve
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
                  title={mine ? "You reported this" : "I've noticed this too"}
                >
                  Me too · {problem.votes + (mine ? 1 : 0)}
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
                  In progress
                </button>
              )}
              {canManage && problem.status !== "resolved" && (
                <button
                  type="button"
                  className={styles.buttonTinted}
                  style={tint("var(--green)")}
                  onClick={() => setResolving(true)}
                >
                  Resolved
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
                  Reopen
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
                    if (!window.confirm("Delete this report?")) e.preventDefault();
                  }}
                >
                  Delete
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
