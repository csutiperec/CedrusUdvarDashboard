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

function toEvents(days: TrashDay[], userId: string | null): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const d of days) {
    const mine = d.duty?.user_id === userId;
    map.set(d.date, [
      {
        id: d.date,
        title: d.duty ? (mine ? "You" : displayName(d.duty.profile)) : "Open",
        subtitle: d.duty?.completed_at ? `${d.label} · Done` : d.label,
        mine: Boolean(d.duty) && mine,
        open: !d.duty,
        done: Boolean(d.duty?.completed_at),
      },
    ]);
  }
  return map;
}

export async function TrashSchedule({ view: requestedView, date: requestedDate }: { view?: string; date?: string }) {
  const today = localDateKey();
  const view = VIEWS.includes(requestedView as CalendarView) ? (requestedView as CalendarView) : "month";
  const date = isDateKey(requestedDate) ? requestedDate : today;

  const grid = monthGrid(date);
  const listEnd = addDays(today, 8 * 7 - 1);
  const [from, to] = view === "list" ? [today, listEnd] : [grid[0] < today ? grid[0] : today, grid[41] > listEnd ? grid[41] : listEnd];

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
  const selected = days.find((d) => d.date === date);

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
            <h3 className={styles.sectionHeader}>{date === today ? "Today" : formatDay(date)}</h3>
            {selected ? (
              <ul className={styles.group}>
                <TrashRow day={selected} me={me} />
              </ul>
            ) : (
              <p className={calendar.empty}>No collection on this day.</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
