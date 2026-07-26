"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireManager } from "@/lib/guards";
import { shiftSchema } from "@/lib/validators";
import { getShift } from "@/lib/data";

type ActionResult = {
  success: boolean;
  message: string;
};

export async function createShift(input: unknown): Promise<ActionResult> {
  await requireManager();
  const parsed = shiftSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please complete the shift form correctly." };

  await prisma.shift.create({ data: parsed.data });
  revalidatePath("/shifts");
  revalidatePath("/dashboard");
  return { success: true, message: "Shift created successfully." };
}

export async function updateShift(id: string, input: unknown): Promise<ActionResult> {
  await requireManager();
  const parsed = shiftSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please complete the shift form correctly." };

  const current = await getShift(id);
  if (!current) return { success: false, message: "Shift not found." };

  await prisma.shift.update({ where: { id }, data: parsed.data });
  revalidatePath("/shifts");
  revalidatePath(`/shifts/${id}/edit`);
  revalidatePath("/dashboard");
  return { success: true, message: "Shift updated successfully." };
}

export async function deleteShift(id: string): Promise<ActionResult> {
  await requireManager();
  const current = await getShift(id);
  if (!current) return { success: false, message: "Shift not found." };

  await prisma.shift.delete({ where: { id } });
  revalidatePath("/shifts");
  revalidatePath("/dashboard");
  return { success: true, message: "Shift deleted successfully." };
}
