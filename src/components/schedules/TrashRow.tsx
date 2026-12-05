"use client";

import { useActionState, useOptimistic } from "react";
import { claimTrashDay, releaseTrashDay, setTrashDayDone } from "@/lib/schedules/actions";
import { binRoutine, relativeDay } from "@/lib/schedules/time";
import type { ActionState, Person, TrashDay, TrashDuty } from "@/lib/schedules/types";
import { Avatar, displayName } from "./Avatar";
import styles from "./schedules.module.css";

export function TrashRow({ day, me }: { day: TrashDay; me: Person | null }) {
  // The row changes as soon as a button is tapped; the server catches up behind it.
  const [duty, setDuty] = useOptimistic(day.duty);

  const [claimState, claim, claiming] = useActionState(async (prev: ActionState, form: FormData) => {
    if (me) {
      const optimistic: TrashDuty = { duty_date: day.date, user_id: me.id, completed_at: null, profile: me };
      setDuty(optimistic);
    }
    return claimTrashDay(prev, form);
  }, null);
  const [releaseState, release, releasing] = useActionState(async (prev: ActionState, form: FormData) => {
    setDuty(null);
    return releaseTrashDay(prev, form);
  }, null);
  const [doneState, toggleDone, toggling] = useActionState(async (prev: ActionState, form: FormData) => {
    if (day.duty) {
      setDuty({ ...day.duty, completed_at: form.get("done") === "true" ? new Date().toISOString() : null });
    }
    return setTrashDayDone(prev, form);
  }, null);

  const saving = claiming || releasing || toggling;
  const mine = Boolean(me) && duty?.user_id === me?.id;
  const done = Boolean(duty?.completed_at);
  const error = saving ? undefined : (claimState?.error ?? releaseState?.error ?? doneState?.error);

  return (
    <li className={styles.row}>
      {duty ? <Avatar person={duty.profile} size={32} /> : <span className={styles.avatarEmpty} aria-hidden />}
      <div className={styles.rowMain}>
        <span className={styles.rowTitle}>
          {relativeDay(day.date)} <span className={styles.badge}>{day.label}</span>
        </span>
        <span className={`${styles.rowSubtitle} ${mine ? styles.mine : ""}`}>
          {duty ? (mine ? "You" : displayName(duty.profile)) : "No one yet"}
          {done ? " · Done" : ` · ${binRoutine(day.date)}`}
        </span>
        {error && <span className={styles.error} role="alert">{error}</span>}
      </div>

      {!duty && (
        <form action={claim}>
          <input type="hidden" name="date" value={day.date} />
          <button className={styles.buttonTinted} disabled={saving}>
            Sign up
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
              <button className={styles.buttonPlain} disabled={saving}>
                Give back
              </button>
            </form>
          )}
        </div>
      )}
    </li>
  );
}
