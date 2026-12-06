import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { AmenitySchedule } from "@/components/schedules/AmenitySchedule";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.nav.items["/grill"] };
}

export default async function GrillPage({ searchParams }: { searchParams: Promise<{ view?: string; date?: string }> }) {
  const { view, date } = await searchParams;
  return <AmenitySchedule amenityId="grill" view={view} date={date} />;
}
