import { getCurrentPerson, getTrashDays } from "@/lib/schedules/data";
import { addDays, binRoutine, isoWeekday, formatDay, isDateKey, localDateKey, monthGrid, relativeDay, type CalendarView } from "@/lib/schedules/time";
import type { TrashDay } from "@/lib/schedules/types";
import { CalendarToolbar } from "@/components/calendar/CalendarToolbar";
import { MonthGrid } from "@/components/calendar/MonthGrid";
import { MiniMonth } from "@/components/calendar/MiniMonth";
import { hrefBuilder, type CalendarEvent } from "@/components/calendar/types";
import calendar from "@/components/calendar/calendar.module.css";
import { displayName } from "./Avatar";
import { TrashRow } from "./TrashRow";
import { PageHeader } from "@/components/ui/PageHeader";
import styles from "./schedules.module.css";

const VIEWS: CalendarView[] = ["day", "month", "list"];
const hrefFor = hrefBuilder("/trash");

/**
 * Two events per collection: "Out" on the evening before and "In" on the day,
 * both belonging to whoever signed up for that collection.
 */
function toEvents(days: TrashDay[], userId: string | null): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  const add = (key: string, e: CalendarEvent) => map.set(key, [...(map.get(key) ?? []), e]);
  for (const d of days) {
    const mine = Boolean(d.duty) && d.duty?.user_id === userId;
    const who = d.duty ? (mine ? "You" : displayName(d.duty.profile)) : "Open";
    const base = { mine, open: !d.duty, done: Boolean(d.duty?.completed_at), subtitle: who };
    add(d.date, { ...base, id: `${d.date}-in`, title: `In · ${d.label}` });
    add(addDays(d.date, -1), { ...base, id: `${d.date}-out`, title: `Out · ${d.label}` });
  }
  // Morning job (bring in) before the evening job (put out).
  for (const list of map.values()) list.sort((x, y) => (x.id.endsWith("-in") ? -1 : 0) - (y.id.endsWith("-in") ? -1 : 0));
  return map;
}

export async function TrashSchedule({ view: requestedView, date: requestedDate }: { view?: string; date?: string }) {
  const today = localDateKey();
  const view = VIEWS.includes(requestedView as CalendarView) ? (requestedView as CalendarView) : "month";
  const date = isDateKey(requestedDate) ? requestedDate : today;

  const grid = monthGrid(date);
  const listEnd = addDays(today, 8 * 7 - 1);
  const [from, to] = view === "list" ? [today, listEnd] : [grid[0] < today ? grid[0] : today, addDays(grid[41] > listEnd ? grid[41] : listEnd, 1)];

  const [me, days] = await Promise.all([getCurrentPerson(), getTrashDays(from, to)]);
  const userId = me?.id ?? null;
  const upcoming = days.filter((d) => d.date >= today && d.date <= listEnd);
  const myNext = upcoming.find((d) => d.duty?.user_id === userId && !d.duty?.completed_at);
  const open = upcoming.filter((d) => !d.duty).length;
  // One line per weekday of the rota, e.g. "Out Sun evening · in Mon: General waste".
  const rota = Array.from(new Map(days.map((d) => [isoWeekday(d.date), d])).values())
    .sort((a, b) => isoWeekday(a.date) - isoWeekday(b.date))
    .map((d) => `${binRoutine(d.date)}: ${d.label}`);
  const events = toEvents(days, userId);
  const bringIn = days.find((d) => d.date === date);
  const putOut = days.find((d) => d.date === addDays(date, 1));

  return (
    <div className={calendar.page} style={{ "--tint": "var(--green)" } as React.CSSProperties}>
      <PageHeader
        title="Trash"
        subtitle="Each turn: put the bins out the evening before collection and bring them back in on the day. Sign up for a day that suits you."
      />

      <div className={styles.summary}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Your next turn</span>
          <span className={styles.summaryValue}>{myNext ? relativeDay(myNext.date) : "None"}</span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Open days, next 8 weeks</span>
          <span className={styles.summaryValue}>{open}</span>
        </div>
      </div>

      <CalendarToolbar view={view} date={date} views={VIEWS} hrefFor={hrefFor} />

      {view === "month" && (
        <>
          <MonthGrid date={date} events={events} hrefFor={hrefFor} />
          <p className={calendar.hint}>{rota.join(". ")}. Pick a day to sign up.</p>
        </>
      )}

      {view === "list" && (
        <section>
          <ul className={styles.group}>
            {upcoming.map((day) => (
              <TrashRow key={day.date} day={day} me={me} />
            ))}
          </ul>
          <p className={styles.footnote}>{rota.join(". ")}.</p>
        </section>
      )}

      {view === "day" && (
        <div className={calendar.dayLayout}>
          <aside className={calendar.sidebar}>
            <MiniMonth date={date} events={events} hrefFor={hrefFor} />
          </aside>
          <section className={calendar.dayMain}>
            {!bringIn && !putOut && <p className={calendar.empty}>No bins to move on this day.</p>}
            {bringIn && (
              <section className={styles.section}>
                <h3 className={styles.sectionHeader}>Bring in · {date === today ? "Today" : formatDay(date)}</h3>
                <ul className={styles.group}>
                  <TrashRow day={bringIn} me={me} />
                </ul>
              </section>
            )}
            {putOut && (
              <section className={styles.section}>
                <h3 className={styles.sectionHeader}>Put out · {date === today ? "This evening" : `${formatDay(date)} evening`}</h3>
                <ul className={styles.group}>
                  <TrashRow day={putOut} me={me} />
                </ul>
              </section>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
