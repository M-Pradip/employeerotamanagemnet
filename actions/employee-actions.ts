"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { employeeSchema, employeeUpdateSchema } from "@/lib/validators";
import { requireManager } from "@/lib/guards";
import { getEmployee } from "@/lib/data";

type ActionResult = {
  success: boolean;
  message: string;
};

export async function createEmployee(input: unknown): Promise<ActionResult> {
  await requireManager();
  const parsed = employeeSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please complete the employee form correctly." };

  const existing = await prisma.employee.findUnique({ where: { email: parsed.data.email } });
  if (existing) return { success: false, message: "An employee with this email already exists." };

  const password = await bcrypt.hash(parsed.data.password, 10);
  await prisma.employee.create({
    data: {
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      password,
      role: parsed.data.role,
      department: parsed.data.department || null,
    },
  });

  revalidatePath("/employees");
  revalidatePath("/dashboard");
  return { success: true, message: "Employee created successfully." };
}

export async function updateEmployee(id: string, input: unknown): Promise<ActionResult> {
  await requireManager();
  const parsed = employeeUpdateSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please complete the employee form correctly." };

  const current = await getEmployee(id);
  if (!current) return { success: false, message: "Employee not found." };

  const existing = await prisma.employee.findUnique({ where: { email: parsed.data.email } });
  if (existing && existing.id !== id) return { success: false, message: "An employee with this email already exists." };

  await prisma.employee.update({
    where: { id },
    data: {
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      role: parsed.data.role,
      department: parsed.data.department || null,
    },
  });

  revalidatePath("/employees");
  revalidatePath(`/employees/${id}/edit`);
  revalidatePath("/dashboard");
  return { success: true, message: "Employee updated successfully." };
}

export async function deleteEmployee(id: string): Promise<ActionResult> {
  await requireManager();
  const current = await getEmployee(id);
  if (!current) return { success: false, message: "Employee not found." };

  await prisma.employee.delete({ where: { id } });
  revalidatePath("/employees");
  revalidatePath("/dashboard");
  return { success: true, message: "Employee deleted successfully." };
}
