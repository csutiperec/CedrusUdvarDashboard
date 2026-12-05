import type { Metadata } from "next";
import { AmenitySchedule } from "@/components/schedules/AmenitySchedule";

export const metadata: Metadata = { title: "Pool" };

export default async function PoolPage({ searchParams }: { searchParams: Promise<{ view?: string; date?: string }> }) {
  const { view, date } = await searchParams;
  return <AmenitySchedule amenityId="pool" view={view} date={date} />;
}
