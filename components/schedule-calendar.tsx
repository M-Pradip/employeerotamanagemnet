"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addMonths, format, isSameDay, parseISO } from "date-fns";
import { createSchedule } from "@/actions/schedule-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { getMonthCalendarDays } from "@/lib/date";
import { cn } from "@/lib/utils";

type Employee = {
  id: string;
  fullName: string;
};

type Shift = {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
};

type ScheduleRecord = {
  id: string;
  employeeId: string;
  shiftId: string;
  workDate: string | Date;
  employee: Employee;
  shift: Shift;
};

type LeaveRequest = {
  employeeId: string;
  startDate: string | Date;
  endDate: string | Date;
  status: "Pending" | "Approved" | "Rejected";
};

type Props = {
  initialMonth: string;
  employees: Employee[];
  shifts: Shift[];
  schedules: ScheduleRecord[];
  leaveRequests: LeaveRequest[];
};

type SlotSelection = {
  date: string;
  shiftId: string;
} | null;

function toDate(value: string | Date) {
  return typeof value === "string" ? parseISO(value) : value;
}

function dateKey(value: Date) {
  return format(value, "yyyy-MM-dd");
}

function isApprovedLeaveOnDate(requests: LeaveRequest[], employeeId: string, date: Date) {
  return requests.some((request) => {
    if (request.employeeId !== employeeId || request.status !== "Approved") return false;
    const startDate = toDate(request.startDate);
    const endDate = toDate(request.endDate);
    return date >= startDate && date <= endDate;
  });
}

export function ScheduleCalendar({ initialMonth, employees, shifts, schedules, leaveRequests }: Props) {
  const router = useRouter();
  const [month, setMonth] = useState(() => toDate(initialMonth));
  const [selection, setSelection] = useState<SlotSelection>(null);
  const [employeeId, setEmployeeId] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setMonth(toDate(initialMonth));
  }, [initialMonth]);

  const monthDays = useMemo(() => getMonthCalendarDays(month), [month]);

  const scheduleBySlot = useMemo(() => {
    const map = new Map<string, ScheduleRecord>();
    for (const schedule of schedules) {
      const dayKey = dateKey(toDate(schedule.workDate));
      map.set(`${dayKey}:${schedule.shiftId}`, schedule);
    }
    return map;
  }, [schedules]);

  const activeSelectionDate = selection ? parseISO(selection.date) : null;

  const eligibleEmployees = useMemo(() => {
    if (!selection) return [];

    return employees.filter((employee) => {
      const alreadyScheduled = schedules.some((schedule) => {
        if (schedule.employeeId !== employee.id) return false;
        return isSameDay(toDate(schedule.workDate), activeSelectionDate as Date);
      });

      if (alreadyScheduled) return false;

      if (activeSelectionDate && isApprovedLeaveOnDate(leaveRequests, employee.id, activeSelectionDate)) {
        return false;
      }

      return true;
    });
  }, [employees, leaveRequests, schedules, selection, activeSelectionDate]);

  function openSlot(date: Date, shiftId: string) {
    setMessage("");
    setSelection({ date: dateKey(date), shiftId });
    setEmployeeId("");
  }

  function closeModal() {
    setSelection(null);
    setEmployeeId("");
    setMessage("");
  }

  function navigateMonth(delta: number) {
    const nextMonth = addMonths(month, delta);
    setMonth(nextMonth);
    router.push(`/schedules?date=${dateKey(nextMonth)}&view=monthly`);
  }

  function goToday() {
    const today = new Date();
    setMonth(today);
    router.push(`/schedules?date=${dateKey(today)}&view=monthly`);
  }

  function assignSelectedSlot() {
    if (!selection || !employeeId) {
      setMessage("Please choose an employee.");
      return;
    }

    const payload = {
      employeeId,
      shiftId: selection.shiftId,
      workDate: selection.date,
    };

    startTransition(async () => {
      const result = await createSchedule(payload);
      if (!result.success) {
        setMessage(result.message);
        return;
      }
      closeModal();
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">{format(month, "MMMM yyyy")}</h2>
          <p className="text-sm text-slate-500">Click an empty shift slot to assign an employee.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => navigateMonth(-1)}>
            Previous
          </Button>
          <Button variant="outline" onClick={goToday}>
            Today
          </Button>
          <Button variant="outline" onClick={() => navigateMonth(1)}>
            Next
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-3">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div key={day} className="px-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            {day}
          </div>
        ))}

        {monthDays.map((day) => {
          const dayKey = dateKey(day);
          const inMonth = day.getMonth() === month.getMonth();
          const daySchedules = shifts.map((shift) => scheduleBySlot.get(`${dayKey}:${shift.id}`)).filter(Boolean);

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "min-h-44 rounded-2xl border bg-white p-3 shadow-sm",
                inMonth ? "opacity-100" : "opacity-45"
              )}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">{format(day, "d")}</p>
                {daySchedules.length > 0 ? (
                  <Badge className="bg-slate-100 text-slate-700">{daySchedules.length} assigned</Badge>
                ) : (
                  <Badge className="border-dashed bg-transparent text-slate-500">Empty</Badge>
                )}
              </div>

              <div className="space-y-2">
                {shifts.map((shift) => {
                  const schedule = scheduleBySlot.get(`${dayKey}:${shift.id}`);
                  if (schedule) {
                    return (
                      <div key={shift.id} className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-emerald-900">{shift.name}</p>
                            <p className="text-emerald-700">
                              {shift.startTime} - {shift.endTime}
                            </p>
                            <p className="mt-1 text-sm font-medium text-emerald-900">{schedule.employee.fullName}</p>
                          </div>
                          <a
                            href={`/schedules/${schedule.id}/edit`}
                            className="rounded-md border border-emerald-300 px-2 py-1 text-[11px] font-medium text-emerald-900"
                          >
                            Edit
                          </a>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={shift.id}
                      type="button"
                      onClick={() => openSlot(day, shift.id)}
                      className="w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 p-2 text-left text-xs transition-colors hover:border-slate-500 hover:bg-slate-100"
                    >
                      <p className="font-semibold text-slate-900">{shift.name}</p>
                      <p className="text-slate-500">
                        {shift.startTime} - {shift.endTime}
                      </p>
                      <p className="mt-1 text-slate-700">Empty slot, click to assign</p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {selection && activeSelectionDate ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-950">Assign shift</h3>
                <p className="text-sm text-slate-500">
                  {format(activeSelectionDate, "MMM d, yyyy")}
                </p>
              </div>
              <button type="button" onClick={closeModal} className="text-sm text-slate-500">
                Close
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-900">
                  Shift: {shifts.find((shift) => shift.id === selection.shiftId)?.name}
                </p>
                <p className="text-sm text-slate-600">
                  {shifts.find((shift) => shift.id === selection.shiftId)?.startTime} -{" "}
                  {shifts.find((shift) => shift.id === selection.shiftId)?.endTime}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee</Label>
                <select
                  id="employeeId"
                  value={employeeId}
                  onChange={(event) => setEmployeeId(event.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select employee</option>
                  {eligibleEmployees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.fullName}
                    </option>
                  ))}
                </select>
                {eligibleEmployees.length === 0 ? (
                  <p className="text-sm text-amber-600">No eligible employees are available for this day.</p>
                ) : null}
              </div>

              {message ? <p className="text-sm text-red-600">{message}</p> : null}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={closeModal}>
                  Cancel
                </Button>
                <Button onClick={assignSelectedSlot} disabled={pending || eligibleEmployees.length === 0}>
                  {pending ? "Assigning..." : "Assign employee"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
