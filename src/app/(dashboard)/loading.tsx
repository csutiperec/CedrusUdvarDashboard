"use client";

import { useI18n } from "@/lib/i18n/client";
import styles from "./loading.module.css";

/**
 * Shown instantly while a dashboard page loads its data on the server.
 * Links prefetch up to this boundary, so tapping a tab swaps the content
 * straight away instead of waiting on Supabase with no feedback.
 */
export default function Loading() {
  const { t } = useI18n();
  return (
    <div className={`${styles.page} window`} aria-busy="true" aria-label={t.common.loading}>
      <div className={styles.head}>
        <div className={`${styles.block} ${styles.icon}`} />
        <div>
          <div className={`${styles.block} ${styles.title}`} />
          <div className={`${styles.block} ${styles.subtitle}`} />
        </div>
      </div>
      <div className={styles.group}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={styles.row}>
            <div className={styles.rowText}>
              <div className={`${styles.block} ${styles.line}`} />
              <div className={`${styles.block} ${styles.lineShort}`} />
            </div>
            <div className={`${styles.block} ${styles.pill}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
