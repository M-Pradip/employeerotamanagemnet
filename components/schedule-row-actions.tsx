"use client";

import Link from "next/link";
import { DeleteScheduleButton } from "@/components/delete-schedule-button";

export function ScheduleRowActions({ id, label }: { id: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Link href={`/schedules/${id}/edit`} className="rounded-md border px-3 py-1.5 text-sm">
        Edit
      </Link>
      <DeleteScheduleButton id={id} label={label} />
    </div>
  );
}
