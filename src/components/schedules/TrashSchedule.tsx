import { getCurrentPerson, getTrashRota } from "@/lib/schedules/data";
import { relativeDay } from "@/lib/schedules/time";
import { TrashRow } from "./TrashRow";
import { PageHeader } from "@/components/ui/PageHeader";
import styles from "./schedules.module.css";

export async function TrashSchedule() {
  const [me, days] = await Promise.all([getCurrentPerson(), getTrashRota(8)]);
  const userId = me?.id ?? null;
  const myNext = days.find((d) => d.duty?.user_id === userId && !d.duty?.completed_at);
  const open = days.filter((d) => !d.duty).length;
  const labels = Array.from(new Set(days.map((d) => d.label)));

  return (
    <div className={styles.page} style={{ "--tint": "var(--green)" } as React.CSSProperties}>
      <PageHeader
        title="Trash"
        subtitle="Take the bins out the evening before collection. Sign up for a day that suits you."
      />

      <div className={styles.summary}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Your next turn</span>
          <span className={styles.summaryValue}>{myNext ? relativeDay(myNext.date) : "None"}</span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Open days</span>
          <span className={styles.summaryValue}>{open}</span>
        </div>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionHeader}>Next 8 weeks</h2>
        <ul className={styles.group}>
          {days.map((day) => (
            <TrashRow key={day.date} day={day} me={me} />
          ))}
        </ul>
        <p className={styles.footnote}>Collection: {labels.join(", ")}.</p>
      </section>
    </div>
  );
}
