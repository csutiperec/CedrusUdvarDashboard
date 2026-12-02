"use client";

import { useActionState } from "react";
import { claimTrashDay, releaseTrashDay, setTrashDayDone } from "@/lib/schedules/actions";
import { relativeDay } from "@/lib/schedules/time";
import type { TrashDay } from "@/lib/schedules/types";
import { Avatar, displayName } from "./Avatar";
import styles from "./schedules.module.css";

export function TrashRow({ day, currentUserId }: { day: TrashDay; currentUserId: string | null }) {
  const [claimState, claim, claiming] = useActionState(claimTrashDay, null);
  const [releaseState, release, releasing] = useActionState(releaseTrashDay, null);
  const [doneState, toggleDone, saving] = useActionState(setTrashDayDone, null);

  const duty = day.duty;
  const mine = duty?.user_id === currentUserId;
  const done = Boolean(duty?.completed_at);
  const error = claimState?.error ?? releaseState?.error ?? doneState?.error;

  return (
    <li className={styles.row}>
      {duty ? <Avatar person={duty.profile} size={32} /> : <span className={styles.avatarEmpty} aria-hidden />}
      <div className={styles.rowMain}>
        <span className={styles.rowTitle}>
          {relativeDay(day.date)} <span className={styles.badge}>{day.label}</span>
        </span>
        <span className={`${styles.rowSubtitle} ${mine ? styles.mine : ""}`}>
          {duty ? (mine ? "You" : displayName(duty.profile)) : "No one yet"}
          {done && " · Done"}
        </span>
        {error && <span className={styles.error} role="alert">{error}</span>}
      </div>

      {!duty && (
        <form action={claim}>
          <input type="hidden" name="date" value={day.date} />
          <button className={styles.buttonTinted} disabled={claiming}>
            {claiming ? "Signing up…" : "Sign up"}
          </button>
        </form>
      )}

      {mine && (
        <div className={styles.rowActions}>
          <form action={toggleDone}>
            <input type="hidden" name="date" value={day.date} />
            <input type="hidden" name="done" value={String(!done)} />
            <button
              className={done ? styles.checkDone : styles.check}
              disabled={saving}
              aria-pressed={done}
              aria-label={done ? "Mark as not done" : "Mark as done"}
              title={done ? "Mark as not done" : "Mark as done"}
            >
              ✓
            </button>
          </form>
          {!done && (
            <form action={release}>
              <input type="hidden" name="date" value={day.date} />
              <button className={styles.buttonPlain} disabled={releasing}>
                {releasing ? "…" : "Give back"}
              </button>
            </form>
          )}
        </div>
      )}
    </li>
  );
}
