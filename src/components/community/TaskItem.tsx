"use client";

import { useActionState, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { taskAction } from "@/lib/community/actions";
import { shortDate, timeAgo } from "@/lib/community/format";
import { displayName, type CommunityTask } from "@/lib/community/types";
import styles from "./community.module.css";

type Props = {
  task: CommunityTask;
  viewerId: string;
  isAdmin: boolean;
  today: string;
};

const indigo = { "--tint": "var(--indigo)" } as React.CSSProperties;
const green = { "--tint": "var(--green)" } as React.CSSProperties;

function IntentButton({
  intent,
  label,
  className,
  style,
  pending,
}: {
  intent: string;
  label: string;
  className: string;
  style?: React.CSSProperties;
  pending: boolean;
}) {
  return (
    <button
      type="submit"
      name="intent"
      value={intent}
      className={className}
      style={style}
      disabled={pending}
    >
      {label}
    </button>
  );
}

export function TaskItem({ task, viewerId, isAdmin, today }: Props) {
  const [state, action, pending] = useActionState(taskAction, null);
  const [finishing, setFinishing] = useState(false);

  const minePosted = task.created_by === viewerId;
  const mineClaimed = task.claimed_by === viewerId;
  const canReview = (minePosted || isAdmin) && !mineClaimed;
  const overdue = task.due_date && task.due_date < today && task.status !== "done";

  let statusBadge: React.ReactNode = null;
  if (task.status === "claimed") {
    statusBadge = (
      <span className={styles.badge} style={{ "--tint": "var(--orange)" } as React.CSSProperties}>
        {mineClaimed ? "You're on it" : `${displayName(task.claimer)} is on it`}
      </span>
    );
  } else if (task.status === "submitted") {
    statusBadge = (
      <span className={styles.badge} style={{ "--tint": "var(--blue)" } as React.CSSProperties}>
        Waiting for confirmation
      </span>
    );
  } else if (task.status === "done") {
    statusBadge = (
      <span className={styles.badge} style={green}>
        Done by {mineClaimed ? "you" : displayName(task.claimer)}
      </span>
    );
  }

  return (
    <li className={styles.row}>
      <div className={styles.points} aria-label={`${task.points} points`}>
        <span className={styles.pointsValue}>{task.points}</span>
        <span className={styles.pointsUnit}>pts</span>
      </div>

      <div className={styles.rowMain}>
        <span className={styles.rowTitle}>{task.title}</span>
        {task.description && <p className={styles.rowText}>{task.description}</p>}
        <span className={styles.rowMeta}>
          <Avatar name={displayName(task.creator)} src={task.creator?.avatar_url} size={18} />
          {minePosted ? "You" : displayName(task.creator)} · {timeAgo(task.created_at)}
          {task.due_date && (
            <span
              className={styles.badge}
              style={
                { "--tint": overdue ? "var(--red)" : "var(--secondary-label)" } as React.CSSProperties
              }
            >
              Due {shortDate(task.due_date)}
            </span>
          )}
          {statusBadge}
        </span>

        {task.status === "submitted" && task.completion_note && (
          <p className={styles.note}>
            <strong>{mineClaimed ? "You" : displayName(task.claimer)}:</strong>{" "}
            {task.completion_note}
          </p>
        )}

        <form action={action}>
          <input type="hidden" name="taskId" value={task.id} />

          {task.status === "open" && (
            <div className={styles.rowActions}>
              {!minePosted && (
                <IntentButton
                  intent="claim"
                  label="I'll do it"
                  className={styles.buttonTinted}
                  style={indigo}
                  pending={pending}
                />
              )}
              {(minePosted || isAdmin) && (
                <IntentButton
                  intent="cancel"
                  label="Remove"
                  className={styles.buttonPlain}
                  style={{ "--tint": "var(--red)" } as React.CSSProperties}
                  pending={pending}
                />
              )}
            </div>
          )}

          {task.status === "claimed" && mineClaimed && !finishing && (
            <div className={styles.rowActions}>
              <button
                type="button"
                className={styles.buttonTinted}
                style={green}
                onClick={() => setFinishing(true)}
              >
                Mark as done
              </button>
              <IntentButton
                intent="release"
                label="Give back"
                className={styles.buttonPlain}
                pending={pending}
              />
            </div>
          )}

          {task.status === "claimed" && mineClaimed && finishing && (
            <div className={styles.inlineForm}>
              <input
                className={styles.inlineInput}
                name="note"
                maxLength={500}
                placeholder="Add a note (optional)"
                aria-label="Note for the person who posted the task"
                autoFocus
              />
              <IntentButton
                intent="submit"
                label="Done"
                className={styles.buttonFilled}
                style={green}
                pending={pending}
              />
            </div>
          )}

          {task.status === "claimed" && !mineClaimed && (minePosted || isAdmin) && (
            <div className={styles.rowActions}>
              <IntentButton
                intent="cancel"
                label="Remove"
                className={styles.buttonPlain}
                style={{ "--tint": "var(--red)" } as React.CSSProperties}
                pending={pending}
              />
            </div>
          )}

          {task.status === "submitted" && canReview && (
            <div className={styles.rowActions}>
              <IntentButton
                intent="approve"
                label={`Confirm · +${task.points} pts`}
                className={styles.buttonFilled}
                style={green}
                pending={pending}
              />
              <IntentButton
                intent="reject"
                label="Not done yet"
                className={styles.buttonPlain}
                pending={pending}
              />
            </div>
          )}
        </form>

        {state?.error && (
          <span className={styles.error} role="alert">
            {state.error}
          </span>
        )}
      </div>
    </li>
  );
}
