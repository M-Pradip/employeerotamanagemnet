"use client";

import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { deleteSchedule } from "@/actions/schedule-actions";

export function DeleteScheduleButton({ id, label }: { id: string; label: string }) {
  const router = useRouter();

  return (
    <ConfirmDialog
      triggerLabel="Delete"
      title={`Delete assignment?`}
      description={label}
      onConfirm={async () => {
        const result = await deleteSchedule(id);
        alert(result.message);
        router.refresh();
      }}
    />
  );
}
