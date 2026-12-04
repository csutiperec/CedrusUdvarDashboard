import type { Metadata } from "next";
import { AmenitySchedule } from "@/components/schedules/AmenitySchedule";

export const metadata: Metadata = { title: "Grill" };

export default async function GrillPage({ searchParams }: { searchParams: Promise<{ view?: string; date?: string }> }) {
  const { view, date } = await searchParams;
  return <AmenitySchedule amenityId="grill" view={view} date={date} />;
}
