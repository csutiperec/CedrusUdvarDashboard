import type { Metadata } from "next";
import { TrashSchedule } from "@/components/schedules/TrashSchedule";

export const metadata: Metadata = { title: "Trash" };

export default async function TrashPage({ searchParams }: { searchParams: Promise<{ view?: string; date?: string }> }) {
  const { view, date } = await searchParams;
  return <TrashSchedule view={view} date={date} />;
}
