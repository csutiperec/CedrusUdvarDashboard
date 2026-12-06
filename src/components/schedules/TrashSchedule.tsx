import { getCurrentPerson, getTrashTasks } from "@/lib/schedules/data";
import { addDays, binRoutine, isoWeekday, formatDay, isDateKey, localDateKey, monthGrid, relativeDay, type CalendarView } from "@/lib/schedules/time";
import { TASK_NAME, type TrashTask } from "@/lib/schedules/types";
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

function toEvents(tasks: TrashTask[], userId: string | null): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const t of tasks) {
    const mine = Boolean(t.duty) && t.duty?.user_id === userId;
    map.set(t.date, [
      ...(map.get(t.date) ?? []),
      {
        id: `${t.collection}-${t.kind}`,
        title: `${t.kind === "out" ? "Out" : "In"} · ${t.label}`,
        subtitle: t.duty ? (mine ? "You" : displayName(t.duty.profile)) : "Open",
        mine,
        open: !t.duty,
        done: Boolean(t.duty?.completed_at),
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

  const [me, tasks] = await Promise.all([getCurrentPerson(), getTrashTasks(from, to)]);
  const userId = me?.id ?? null;
  const upcoming = tasks.filter((t) => t.date >= today && t.date <= listEnd);
  const myNext = upcoming.find((t) => t.duty?.user_id === userId && !t.duty?.completed_at);
  const open = upcoming.filter((t) => !t.duty).length;
  // One line per collection weekday, e.g. "Out Sun evening · in Mon: General waste".
  const rota = Array.from(new Map(tasks.map((t) => [isoWeekday(t.collection), t])).values())
    .sort((a, b) => isoWeekday(a.collection) - isoWeekday(b.collection))
    .map((t) => `${binRoutine(t.collection)}: ${t.label}`);
  const events = toEvents(tasks, userId);
  const todays = tasks.filter((t) => t.date === date);

  return (
    <div className={calendar.page} style={{ "--tint": "var(--green)" } as React.CSSProperties}>
      <PageHeader
        title="Trash"
        subtitle="Bins go out the evening before collection and come back in on the day. Sign up for either job; each one earns 5 points when you tick it off."
      />

      <div className={styles.summary}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Your next turn</span>
          <span className={styles.summaryValue}>
            {myNext ? `${TASK_NAME[myNext.kind]} ${relativeDay(myNext.date)}${myNext.kind === "out" ? " evening" : ""}` : "None"}
          </span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Open jobs, next 8 weeks</span>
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
            {upcoming.map((t) => (
              <TrashRow key={`${t.collection}-${t.kind}`} task={t} me={me} />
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
            {todays.length ? (
              <ul className={styles.group}>
                {todays.map((t) => (
                  <TrashRow key={`${t.collection}-${t.kind}`} task={t} me={me} />
                ))}
              </ul>
            ) : (
              <p className={calendar.empty}>No bins to move on this day.</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
