"use client";

import { useState, useTransition } from "react";
import { deleteAccount } from "@/lib/account/actions";
import { useI18n } from "@/lib/i18n/client";
import styles from "./settings.module.css";

/** Red "Delete my account" row that asks once more before deleting. */
export function DeleteAccountButton() {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const remove = () =>
    startTransition(async () => {
      setError(null);
      const result = await deleteAccount();
      if (result?.error) setError(result.error);
    });

  return (
    <>
      <ul className={styles.list} aria-busy={pending || undefined}>
        {!confirming ? (
          <li>
            <button type="button" className={`${styles.row} ${styles.destructive}`} onClick={() => setConfirming(true)}>
              {t.settings.deleteAccount}
            </button>
          </li>
        ) : (
          <>
            <li>
              <div className={`${styles.row} ${styles.confirmText}`}>{t.settings.deleteConfirm}</div>
            </li>
            <li className={styles.confirmButtons}>
              <button type="button" className={styles.row} onClick={() => setConfirming(false)} disabled={pending}>
                {t.common.cancel}
              </button>
              <button
                type="button"
                className={`${styles.row} ${styles.destructive} ${styles.strong}`}
                onClick={remove}
                disabled={pending}
              >
                {pending ? t.settings.deleting : t.settings.deleteConfirmButton}
              </button>
            </li>
          </>
        )}
      </ul>
      {error ? (
        <p className={`${styles.footnote} ${styles.error}`} role="alert">
          {error}
        </p>
      ) : (
        <p className={styles.footnote}>{t.settings.deleteAccountFootnote}</p>
      )}
    </>
  );
}
