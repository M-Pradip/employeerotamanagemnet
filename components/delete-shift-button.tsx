"use client";

import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { deleteShift } from "@/actions/shift-actions";

export function DeleteShiftButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();

  return (
    <ConfirmDialog
      triggerLabel="Delete"
      title={`Delete ${name}?`}
      description="This will remove the shift and any linked schedules."
      onConfirm={async () => {
        const result = await deleteShift(id);
        alert(result.message);
        router.refresh();
      }}
    />
  );
}
