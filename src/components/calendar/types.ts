import type { CalendarView } from "@/lib/schedules/time";

/** One entry shown in a month cell. */
export interface CalendarEvent {
  id: string;
  /** "08:00", or omitted for all-day entries. */
  time?: string;
  title: string;
  /** Second line, for all-day entries such as a collection type. */
  subtitle?: string;
  /** Belongs to the signed-in resident: drawn in the solid tint. */
  mine?: boolean;
  /** Nobody has it yet: drawn as an outlined placeholder. */
  open?: boolean;
  done?: boolean;
}

export type HrefFor = (view: CalendarView, date: string) => string;

export function hrefBuilder(basePath: string): HrefFor {
  return (view, date) => `${basePath}?view=${view}&date=${date}`;
}
