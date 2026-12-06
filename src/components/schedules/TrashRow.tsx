"use client";

import { useActionState, useOptimistic } from "react";
import { claimTrashDay, releaseTrashDay, setTrashDayDone } from "@/lib/schedules/actions";
import { formatDay, relativeDay } from "@/lib/schedules/time";
import { displayName, type ActionState, type Person, type TrashDuty, type TrashTask } from "@/lib/schedules/types";
import { useI18n } from "@/lib/i18n/client";
import { Avatar } from "./Avatar";
import styles from "./schedules.module.css";

export function TrashRow({ task, me }: { task: TrashTask; me: Person | null }) {
  const { locale, t } = useI18n();
  const day = task;
  // The row changes as soon as a button is tapped; the server catches up behind it.
  const [duty, setDuty] = useOptimistic(day.duty);

  const [claimState, claim, claiming] = useActionState(async (prev: ActionState, form: FormData) => {
    if (me) {
      const optimistic: TrashDuty = { duty_date: task.collection, task: task.kind, user_id: me.id, completed_at: null, profile: me };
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
          {t.trash.when(t.trash.task[task.kind], relativeDay(task.date, locale), task.kind === "out")}{" "}
          <span className={styles.badge}>{t.trash.labels[task.label] ?? task.label}</span>
        </span>
        <span className={`${styles.rowSubtitle} ${mine ? styles.mine : ""}`}>
          {duty ? (mine ? t.common.you : displayName(duty.profile, t.common.resident)) : t.trash.noOneYet}
          {done ? t.trash.doneWithPoints : task.kind === "out" ? t.trash.forCollection(formatDay(task.collection, locale, { weekday: "long" })) : ""}
        </span>
        {error && <span className={styles.error} role="alert">{error}</span>}
      </div>

      {!duty && (
        <form action={claim}>
          <input type="hidden" name="date" value={task.collection} />
          <input type="hidden" name="task" value={task.kind} />
          <button className={styles.buttonTinted} disabled={saving}>
            {t.trash.signUp}
          </button>
        </form>
      )}

      {mine && (
        <div className={styles.rowActions}>
          <form action={toggleDone}>
            <input type="hidden" name="date" value={task.collection} />
          <input type="hidden" name="task" value={task.kind} />
            <input type="hidden" name="done" value={String(!done)} />
            <button
              className={done ? styles.checkDone : styles.check}
              disabled={saving}
              aria-pressed={done}
              aria-label={done ? t.trash.markNotDone : t.trash.markDone}
              title={done ? t.trash.markNotDone : t.trash.markDone}
            >
              ✓
            </button>
          </form>
          {!done && (
            <form action={release}>
              <input type="hidden" name="date" value={task.collection} />
          <input type="hidden" name="task" value={task.kind} />
              <button className={styles.buttonPlain} disabled={saving}>
                {t.trash.giveBack}
              </button>
            </form>
          )}
        </div>
      )}
    </li>
  );
}
