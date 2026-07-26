"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { updateLeaveStatus } from "@/actions/leave-actions";

export function LeaveStatusActions({ id }: { id: string }) {
  const router = useRouter();

  async function handle(status: "Approved" | "Rejected") {
    const result = await updateLeaveStatus(id, status);
    alert(result.message);
    router.refresh();
  }

  return (
    <div className="flex gap-2">
      <Button size="sm" onClick={() => handle("Approved")}>
        Approve
      </Button>
      <Button variant="outline" size="sm" onClick={() => handle("Rejected")}>
        Reject
      </Button>
    </div>
  );
}
