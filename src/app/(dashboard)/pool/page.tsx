import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { AmenitySchedule } from "@/components/schedules/AmenitySchedule";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.nav.items["/pool"] };
}

export default async function PoolPage({ searchParams }: { searchParams: Promise<{ view?: string; date?: string }> }) {
  const { view, date } = await searchParams;
  return <AmenitySchedule amenityId="pool" view={view} date={date} />;
}
