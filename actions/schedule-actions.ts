"use server";

import { revalidatePath } from "next/cache";
import { parseISO } from "date-fns";
import { prisma } from "@/lib/prisma";
import { requireManager } from "@/lib/guards";
import { scheduleSchema } from "@/lib/validators";
import { getSchedule, hasApprovedLeaveOverlap, hasScheduleConflict } from "@/lib/data";

type ActionResult = {
  success: boolean;
  message: string;
};

export async function createSchedule(input: unknown): Promise<ActionResult> {
  await requireManager();
  const parsed = scheduleSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please complete the schedule form correctly." };

  const workDate = parseISO(parsed.data.workDate);
  const employee = await prisma.employee.findUnique({ where: { id: parsed.data.employeeId } });
  const shift = await prisma.shift.findUnique({ where: { id: parsed.data.shiftId } });
  if (!employee || !shift) return { success: false, message: "Employee or shift not found." };

  if (await hasScheduleConflict(employee.id, workDate)) {
    return { success: false, message: "This employee already has a shift on that date." };
  }

  if (await hasApprovedLeaveOverlap(employee.id, workDate)) {
    return { success: false, message: "This employee has approved leave on that date." };
  }

  await prisma.schedule.create({
    data: {
      employeeId: employee.id,
      shiftId: shift.id,
      workDate,
    },
  });

  revalidatePath("/schedules");
  revalidatePath("/dashboard");
  revalidatePath("/my-schedule");
  return { success: true, message: "Schedule created successfully." };
}

export async function updateSchedule(id: string, input: unknown): Promise<ActionResult> {
  await requireManager();
  const parsed = scheduleSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please complete the schedule form correctly." };

  const current = await getSchedule(id);
  if (!current) return { success: false, message: "Schedule not found." };

  const workDate = parseISO(parsed.data.workDate);
  if (await hasScheduleConflict(parsed.data.employeeId, workDate, id)) {
    return { success: false, message: "This employee already has a shift on that date." };
  }

  if (await hasApprovedLeaveOverlap(parsed.data.employeeId, workDate)) {
    return { success: false, message: "This employee has approved leave on that date." };
  }

  await prisma.schedule.update({
    where: { id },
    data: {
      employeeId: parsed.data.employeeId,
      shiftId: parsed.data.shiftId,
      workDate,
    },
  });

  revalidatePath("/schedules");
  revalidatePath(`/schedules/${id}/edit`);
  revalidatePath("/dashboard");
  revalidatePath("/my-schedule");
  return { success: true, message: "Schedule updated successfully." };
}

export async function deleteSchedule(id: string): Promise<ActionResult> {
  await requireManager();
  const current = await getSchedule(id);
  if (!current) return { success: false, message: "Schedule not found." };

  await prisma.schedule.delete({ where: { id } });
  revalidatePath("/schedules");
  revalidatePath("/dashboard");
  revalidatePath("/my-schedule");
  return { success: true, message: "Schedule deleted successfully." };
}
