"use client";

import { useActionState, useEffect, useState } from "react";
import { PlusIcon } from "@/components/ui/icons";
import { createTask } from "@/lib/community/actions";
import { Sheet } from "./Sheet";
import styles from "./community.module.css";

const POINT_OPTIONS = [5, 10, 20, 50];

export function NewTaskButton({ today }: { today: string }) {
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
        style={{ "--tint": "var(--indigo)" } as React.CSSProperties}
        onClick={() => setOpen(true)}
      >
        <PlusIcon size={16} /> New task
      </button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="New task"
        submitLabel="Post"
        action={action}
        formKey={formKey}
      >
        <div className={styles.fieldGroup}>
          <div className={styles.fields}>
            <label className={styles.field}>
              <input
                className={styles.input}
                name="title"
                placeholder="What needs doing?"
                required
                minLength={3}
                maxLength={120}
                aria-label="Title"
              />
            </label>
            <label className={styles.field}>
              <textarea
                className={styles.textarea}
                name="description"
                placeholder="Details (optional)"
                maxLength={2000}
                aria-label="Details"
              />
            </label>
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <span className={styles.fieldLabel} id="points-label">
            Points
          </span>
          <div
            className={styles.chips}
            role="radiogroup"
            aria-labelledby="points-label"
            style={{ "--tint": "var(--indigo)" } as React.CSSProperties}
          >
            {POINT_OPTIONS.map((p) => (
              <label key={p} className={styles.chip}>
                <input type="radio" name="points" value={p} defaultChecked={p === 10} />
                <span>{p} pts</span>
              </label>
            ))}
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <div className={styles.fields}>
            <label className={styles.field}>
              <span className={styles.fieldName}>Due</span>
              <input
                className={`${styles.input} ${styles.inputEnd}`}
                type="date"
                name="due_date"
                min={today}
              />
            </label>
          </div>
          <p className={styles.footnote}>
            Someone else picks it up. When they mark it done, you confirm and they get the points.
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
