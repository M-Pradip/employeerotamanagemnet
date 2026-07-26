"use client";

import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { deleteEmployee } from "@/actions/employee-actions";

export function DeleteEmployeeButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();

  return (
    <ConfirmDialog
      triggerLabel="Delete"
      title={`Delete ${name}?`}
      description="This will permanently remove the employee and related schedules/leave requests."
      onConfirm={async () => {
        const result = await deleteEmployee(id);
        alert(result.message);
        router.refresh();
      }}
    />
  );
}
