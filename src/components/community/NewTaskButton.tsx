"use client";

import { useActionState, useEffect, useState } from "react";
import { PlusIcon } from "@/components/ui/icons";
import { createTask } from "@/lib/community/actions";
import { Sheet } from "./Sheet";
import { useI18n } from "@/lib/i18n/client";
import styles from "./community.module.css";

const POINT_OPTIONS = [5, 10, 20, 50];

export function NewTaskButton({ today }: { today: string }) {
  const { t } = useI18n();
  const tt = t.tasks;
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [state, action] = useActionState(createTask, null);

  useEffect(() => {
    if (state?.ok) {
      setOpen(false);
      setFormKey((k) => k + 1);
    }
  }, [state]);

  return (
    <>
      <button
        type="button"
        className={styles.buttonFilled}
        onClick={() => setOpen(true)}
      >
        <PlusIcon size={16} /> {tt.newTask}
      </button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={tt.newTask}
        submitLabel={tt.post}
        action={action}
        formKey={formKey}
      >
        <div className={styles.fieldGroup}>
          <div className={styles.fields}>
            <label className={styles.field}>
              <input
                className={styles.input}
                name="title"
                placeholder={tt.titlePlaceholder}
                required
                minLength={3}
                maxLength={120}
                aria-label={tt.titleLabel}
              />
            </label>
            <label className={styles.field}>
              <textarea
                className={styles.textarea}
                name="description"
                placeholder={tt.detailsPlaceholder}
                maxLength={2000}
                aria-label={tt.detailsLabel}
              />
            </label>
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <span className={styles.fieldLabel} id="points-label">
            {tt.pointsLabel}
          </span>
          <div
            className={styles.chips}
            role="radiogroup"
            aria-labelledby="points-label"
          >
            {POINT_OPTIONS.map((p) => (
              <label key={p} className={styles.chip}>
                <input type="radio" name="points" value={p} defaultChecked={p === 10} />
                <span>{p} {t.common.pts}</span>
              </label>
            ))}
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <div className={styles.fields}>
            <label className={styles.field}>
              <span className={styles.fieldName}>{tt.due}</span>
              <input
                className={`${styles.input} ${styles.inputEnd}`}
                type="date"
                name="due_date"
                min={today}
              />
            </label>
          </div>
          <p className={styles.footnote}>
            {tt.newTaskFootnote}
          </p>
        </div>

        {state?.error && (
          <p className={styles.error} role="alert">
            {state.error}
          </p>
        )}
      </Sheet>
    </>
  );
}
