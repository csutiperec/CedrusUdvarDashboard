import type { Metadata } from "next";
import { TrashSchedule } from "@/components/schedules/TrashSchedule";

export const metadata: Metadata = { title: "Trash" };

export default function TrashPage() {
  return <TrashSchedule />;
}
