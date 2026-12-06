import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { TrashSchedule } from "@/components/schedules/TrashSchedule";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.nav.items["/trash"] };
}

export default async function TrashPage({ searchParams }: { searchParams: Promise<{ view?: string; date?: string }> }) {
  const { view, date } = await searchParams;
  return <TrashSchedule view={view} date={date} />;
}
