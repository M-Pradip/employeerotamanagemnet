import { z } from "zod";

export const employeeSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["Manager", "Employee"]),
  department: z.string().max(100).optional().or(z.literal("")),
});

export const employeeUpdateSchema = employeeSchema.omit({ password: true });

export const shiftSchema = z.object({
  name: z.string().min(2, "Shift name is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
});

export const scheduleSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  shiftId: z.string().min(1, "Shift is required"),
  workDate: z.string().min(1, "Work date is required"),
});

export const leaveRequestSchema = z.object({
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  reason: z.string().min(3, "Reason is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
