import { prisma } from "@/lib/prisma";
import { endOfDay, startOfDay } from "date-fns";

export async function getDashboardCounts() {
  const [employees, shifts, schedules, pendingLeaves] = await Promise.all([
    prisma.employee.count(),
    prisma.shift.count(),
    prisma.schedule.count(),
    prisma.leaveRequest.count({ where: { status: "Pending" } }),
  ]);

  return { employees, shifts, schedules, pendingLeaves };
}

export async function getEmployees() {
  return prisma.employee.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getEmployee(id: string) {
  return prisma.employee.findUnique({ where: { id } });
}

export async function getShifts() {
  return prisma.shift.findMany({
    orderBy: { name: "asc" },
  });
}

export async function getShift(id: string) {
  return prisma.shift.findUnique({ where: { id } });
}

export async function getSchedules(filter?: { employeeId?: string; from?: Date; to?: Date }) {
  return prisma.schedule.findMany({
    where: {
      employeeId: filter?.employeeId,
      workDate: filter?.from && filter?.to ? { gte: startOfDay(filter.from), lte: endOfDay(filter.to) } : undefined,
    },
    include: {
      employee: true,
      shift: true,
    },
    orderBy: [{ workDate: "asc" }, { shift: { startTime: "asc" } }],
  });
}

export async function getSchedule(id: string) {
  return prisma.schedule.findUnique({
    where: { id },
    include: { employee: true, shift: true },
  });
}

export async function getLeaveRequests(filter?: { employeeId?: string }) {
  return prisma.leaveRequest.findMany({
    where: {
      employeeId: filter?.employeeId,
    },
    include: { employee: true },
    orderBy: [{ createdAt: "desc" }],
  });
}

export async function getLeaveRequest(id: string) {
  return prisma.leaveRequest.findUnique({
    where: { id },
    include: { employee: true },
  });
}

export async function hasApprovedLeaveOverlap(employeeId: string, date: Date, excludeId?: string) {
  const count = await prisma.leaveRequest.count({
    where: {
      employeeId,
      status: "Approved",
      ...(excludeId ? { id: { not: excludeId } } : {}),
      startDate: { lte: date },
      endDate: { gte: date },
    },
  });

  return count > 0;
}

export async function hasScheduleConflict(employeeId: string, date: Date, excludeId?: string) {
  const count = await prisma.schedule.count({
    where: {
      employeeId,
      ...(excludeId ? { id: { not: excludeId } } : {}),
      workDate: {
        gte: startOfDay(date),
        lte: endOfDay(date),
      },
    },
  });

  return count > 0;
}
