import { getCurrentPerson, getTrashTasks } from "@/lib/schedules/data";
import { addDays, binRoutine, isoWeekday, formatDay, isDateKey, localDateKey, monthGrid, relativeDay, type CalendarView } from "@/lib/schedules/time";
import type { TrashTask } from "@/lib/schedules/types";
import { capitalize } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import type { Messages } from "@/lib/i18n/messages";
import { CalendarToolbar } from "@/components/calendar/CalendarToolbar";
import { MonthGrid } from "@/components/calendar/MonthGrid";
import { MiniMonth } from "@/components/calendar/MiniMonth";
import { hrefBuilder, type CalendarEvent } from "@/components/calendar/types";
import calendar from "@/components/calendar/calendar.module.css";
import { displayName } from "@/lib/schedules/types";
import { TrashRow } from "./TrashRow";
import { PageHeader } from "@/components/ui/PageHeader";
import styles from "./schedules.module.css";

const VIEWS: CalendarView[] = ["day", "month", "list"];
const hrefFor = hrefBuilder("/trash");

function toEvents(tasks: TrashTask[], userId: string | null, t: Messages): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const job of tasks) {
    const mine = Boolean(job.duty) && job.duty?.user_id === userId;
    map.set(job.date, [
      ...(map.get(job.date) ?? []),
      {
        id: `${job.collection}-${job.kind}`,
        title: `${t.trash.short[job.kind]} · ${t.trash.labels[job.label] ?? job.label}`,
        subtitle: job.duty ? (mine ? t.common.you : displayName(job.duty.profile, t.common.resident)) : t.trash.open,
        mine,
        open: !job.duty,
        done: Boolean(job.duty?.completed_at),
      },
    ]);
  }
  return map;
}

export async function TrashSchedule({ view: requestedView, date: requestedDate }: { view?: string; date?: string }) {
  const { locale, t } = await getI18n();
  const today = localDateKey();
  const view = VIEWS.includes(requestedView as CalendarView) ? (requestedView as CalendarView) : "month";
  const date = isDateKey(requestedDate) ? requestedDate : today;

  const grid = monthGrid(date);
  const listEnd = addDays(today, 8 * 7 - 1);
  const [from, to] = view === "list" ? [today, listEnd] : [grid[0] < today ? grid[0] : today, grid[41] > listEnd ? grid[41] : listEnd];

  const [me, tasks] = await Promise.all([getCurrentPerson(), getTrashTasks(from, to)]);
  const userId = me?.id ?? null;
  const upcoming = tasks.filter((job) => job.date >= today && job.date <= listEnd);
  const myNext = upcoming.find((job) => job.duty?.user_id === userId && !job.duty?.completed_at);
  const open = upcoming.filter((job) => !job.duty).length;
  // One line per collection weekday, e.g. "Out Sun evening · in Mon: General waste".
  const rota = Array.from(new Map(tasks.map((job) => [isoWeekday(job.collection), job])).values())
    .sort((a, b) => isoWeekday(a.collection) - isoWeekday(b.collection))
    .map((job) => `${binRoutine(job.collection, locale)}: ${t.trash.labels[job.label] ?? job.label}`);
  const events = toEvents(tasks, userId, t);
  const todays = tasks.filter((job) => job.date === date);

  return (
    <div className={`${calendar.page} window`} style={{ "--tint": "var(--green)" } as React.CSSProperties}>
      <PageHeader
        app="trash"
        title={t.trash.title}
        subtitle={t.trash.subtitle}
      />

      <div className={styles.summary}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>{t.trash.yourNextTurn}</span>
          <span className={styles.summaryValue}>
            {myNext ? t.trash.nextTurn(t.trash.task[myNext.kind], relativeDay(myNext.date, locale), myNext.kind === "out") : t.trash.none}
          </span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>{t.trash.openJobs}</span>
          <span className={styles.summaryValue}>{open}</span>
        </div>
      </div>

      <CalendarToolbar view={view} date={date} views={VIEWS} hrefFor={hrefFor} />

      {view === "month" && (
        <>
          <MonthGrid date={date} events={events} hrefFor={hrefFor} />
          <p className={calendar.hint}>{rota.join(". ")}. {t.trash.pickDayToSignUp}</p>
        </>
      )}

      {view === "list" && (
        <section>
          <ul className={styles.group}>
            {upcoming.map((job) => (
              <TrashRow key={`${job.collection}-${job.kind}`} task={job} me={me} />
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
            <h3 className={styles.sectionHeader}>{date === today ? t.common.today : capitalize(formatDay(date, locale))}</h3>
            {todays.length ? (
              <ul className={styles.group}>
                {todays.map((job) => (
                  <TrashRow key={`${job.collection}-${job.kind}`} task={job} me={me} />
                ))}
              </ul>
            ) : (
              <p className={calendar.empty}>{t.trash.noBins}</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
