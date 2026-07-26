"use server";

import { revalidatePath } from "next/cache";
import { parseISO } from "date-fns";
import { prisma } from "@/lib/prisma";
import { leaveRequestSchema } from "@/lib/validators";
import { requireManager, requireUser } from "@/lib/guards";
import { getLeaveRequest } from "@/lib/data";

type ActionResult = {
  success: boolean;
  message: string;
};

export async function createLeaveRequest(input: unknown): Promise<ActionResult> {
  const session = await requireUser();
  const parsed = leaveRequestSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please complete the leave form correctly." };

  const startDate = parseISO(parsed.data.startDate);
  const endDate = parseISO(parsed.data.endDate);
  if (endDate < startDate) return { success: false, message: "End date must be on or after start date." };

  await prisma.leaveRequest.create({
    data: {
      employeeId: session.user.id,
      startDate,
      endDate,
      reason: parsed.data.reason,
      status: "Pending",
    },
  });

  revalidatePath("/my-leave");
  revalidatePath("/leave");
  revalidatePath("/dashboard");
  return { success: true, message: "Leave request submitted successfully." };
}

export async function updateLeaveStatus(id: string, status: "Approved" | "Rejected"): Promise<ActionResult> {
  await requireManager();
  const current = await getLeaveRequest(id);
  if (!current) return { success: false, message: "Leave request not found." };

  await prisma.leaveRequest.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/leave");
  revalidatePath("/dashboard");
  revalidatePath("/my-leave");
  return { success: true, message: `Leave request ${status.toLowerCase()}.` };
}
