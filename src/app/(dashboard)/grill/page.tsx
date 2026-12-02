import type { Metadata } from "next";
import { AmenitySchedule } from "@/components/schedules/AmenitySchedule";

export const metadata: Metadata = { title: "Grill" };

export default async function GrillPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { date } = await searchParams;
  return <AmenitySchedule amenityId="grill" date={date} />;
}
