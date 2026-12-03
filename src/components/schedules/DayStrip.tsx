import Link from "next/link";
import { addDays, formatDay, localDateKey } from "@/lib/schedules/time";
import styles from "./schedules.module.css";

export function DayStrip({ basePath, selected, days = 14 }: { basePath: string; selected: string; days?: number }) {
  const today = localDateKey();
  const keys = Array.from({ length: days }, (_, i) => addDays(today, i));
  return (
    <nav className={styles.dayStrip} aria-label="Choose a day">
      {keys.map((key) => {
        const active = key === selected;
        return (
          <Link
            key={key}
            href={`${basePath}?date=${key}`}
            className={`${styles.day} ${active ? styles.dayActive : ""}`}
            aria-current={active ? "date" : undefined}
            scroll={false}
          >
            <span className={styles.dayName}>{key === today ? "Today" : formatDay(key, { weekday: "short" })}</span>
            <span className={styles.dayNumber}>{formatDay(key, { day: "numeric" })}</span>
          </Link>
        );
      })}
    </nav>
  );
}
