"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import styles from "./community.module.css";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Form action; the whole sheet (including the Add button in the bar) is one form. */
  action: (form: FormData) => void | Promise<void>;
  submitLabel: string;
  formKey?: number;
  children: ReactNode;
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={styles.sheetDone} disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}

/** iOS-style modal sheet: bottom sheet on phones, centred card on larger screens. */
export function Sheet({ open, onClose, title, action, submitLabel, formKey, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      onClose={onClose}
      onClick={(e) => {
        // Tap on the backdrop closes the sheet.
        if (e.target === e.currentTarget) onClose();
      }}
      aria-label={title}
    >
      <form key={formKey} action={action}>
        <div className={styles.sheetBar}>
          <button type="button" className={styles.sheetCancel} onClick={onClose}>
            Cancel
          </button>
          <h2 className={styles.sheetTitle}>{title}</h2>
          <SubmitButton label={submitLabel} />
        </div>
        <div className={styles.sheetBody}>{children}</div>
      </form>
    </dialog>
  );
}
