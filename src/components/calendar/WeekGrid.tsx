import Link from "next/link";
import { formatDay, formatTime, localDateKey, localMinutes } from "@/lib/schedules/time";
import type { Slot } from "@/lib/schedules/types";
import { displayName } from "@/lib/schedules/types";
import { capitalize } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import type { HrefFor } from "./types";
import styles from "./calendar.module.css";

const HOUR_PX = 52;

/** Calendar's Week view: a time grid with one column per day and a block per slot. */
export async function WeekGrid({
  days,
  slotsByDay,
  opens,
  closes,
  capacity,
  currentUserId,
  hrefFor,
}: {
  days: string[];
  slotsByDay: Map<string, Slot[]>;
  /** Minutes after midnight. */
  opens: number;
  closes: number;
  capacity: number;
  currentUserId: string | null;
  hrefFor: HrefFor;
}) {
  const { locale, t } = await getI18n();
  const today = localDateKey();
  const first = Math.floor(opens / 60) * 60;
  const last = Math.ceil(closes / 60) * 60;
  const px = (minutes: number) => ((minutes - first) / 60) * HOUR_PX;
  const hours = Array.from({ length: (last - first) / 60 }, (_, i) => first + i * 60);
  const now = localMinutes(new Date());

  return (
    <div className={styles.week}>
      <div className={styles.weekInner}>
        <div className={styles.weekHead}>
          <span />
          {days.map((key) => (
            <Link key={key} href={hrefFor("day", key)} scroll={false} className={styles.weekDayHead}>
              <span className={styles.weekDayName}>{capitalize(formatDay(key, locale, { weekday: "short" }))}</span>
              <span className={`${styles.weekDayNumber} ${key === today ? styles.today : ""}`}>{Number(key.slice(8))}</span>
            </Link>
          ))}
        </div>

        <div className={styles.weekBody} style={{ height: px(last), "--hour": `${HOUR_PX}px` } as React.CSSProperties}>
          <div className={styles.gutter}>
            {hours.map((h) => (
              <span key={h} className={styles.gutterLabel} style={{ top: px(h) }}>
                {`${String(h / 60).padStart(2, "0")}:00`}
              </span>
            ))}
          </div>

          {days.map((key) => (
            <div key={key} className={`${styles.weekColumn} ${key === today ? styles.weekColumnToday : ""}`}>
              {(slotsByDay.get(key) ?? []).map((slot) => {
                const start = localMinutes(slot.startsAt);
                const end = start + (new Date(slot.endsAt).getTime() - new Date(slot.startsAt).getTime()) / 60000;
                const taken = slot.bookings.length;
                const mine = slot.bookings.some((b) => b.user_id === currentUserId);
                const full = taken >= capacity;
                const names = slot.bookings.map((b) => (b.user_id === currentUserId ? t.common.you : displayName(b.profile, t.common.resident)));
                return (
                  <Link
                    key={slot.startsAt}
                    href={hrefFor("day", key)}
                    scroll={false}
                    className={[
                      styles.block,
                      taken ? styles.blockBooked : styles.blockFree,
                      mine && styles.blockMine,
                      slot.isPast && styles.blockPast,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    style={{ top: px(start) + 1, height: px(end) - px(start) - 2 }}
                    title={`${formatTime(slot.startsAt)}–${formatTime(slot.endsAt)} · ${
                      taken ? names.join(", ") : t.calendar.available
                    }`}
                  >
                    <span className={styles.blockTime}>{formatTime(slot.startsAt)}</span>
                    {taken > 0 ? (
                      <span className={styles.blockTitle}>
                        {capacity > 1 ? `${taken}/${capacity} · ` : ""}
                        {names.join(", ")}
                      </span>
                    ) : (
                      !slot.isPast && <span className={styles.blockFreeLabel}>{full ? t.calendar.full : t.calendar.free}</span>
                    )}
                  </Link>
                );
              })}
              {key === today && now >= first && now <= last && (
                <span className={styles.nowLine} style={{ top: px(now) }} aria-hidden />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
