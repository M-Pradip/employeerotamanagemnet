"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { scheduleSchema } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSchedule, updateSchedule } from "@/actions/schedule-actions";

type ScheduleValues = z.infer<typeof scheduleSchema>;

type EmployeeOption = {
  id: string;
  fullName: string;
};

type ShiftOption = {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
};

type Props = {
  mode: "create" | "edit";
  employees: EmployeeOption[];
  shifts: ShiftOption[];
  initialValues?: Partial<ScheduleValues>;
  onSuccessPath: string;
  scheduleId?: string;
};

export function ScheduleForm({
  mode,
  employees,
  shifts,
  initialValues,
  onSuccessPath,
  scheduleId,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ScheduleValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      employeeId: initialValues?.employeeId ?? employees[0]?.id ?? "",
      shiftId: initialValues?.shiftId ?? shifts[0]?.id ?? "",
      workDate: initialValues?.workDate ?? "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    setMessage("");
    startTransition(async () => {
      const result = mode === "create" ? await createSchedule(values) : await updateSchedule(scheduleId ?? "", values);
      if (!result.success) {
        setMessage(result.message);
        return;
      }
      router.push(onSuccessPath);
      router.refresh();
    });
  });

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="employeeId">Employee</Label>
          <select
            id="employeeId"
            className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            {...register("employeeId")}
          >
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.fullName}
              </option>
            ))}
          </select>
          {errors.employeeId ? <p className="text-sm text-red-600">{errors.employeeId.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="shiftId">Shift</Label>
          <select
            id="shiftId"
            className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            {...register("shiftId")}
          >
            {shifts.map((shift) => (
              <option key={shift.id} value={shift.id}>
                {shift.name} ({shift.startTime} - {shift.endTime})
              </option>
            ))}
          </select>
          {errors.shiftId ? <p className="text-sm text-red-600">{errors.shiftId.message}</p> : null}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="workDate">Work date</Label>
        <Input id="workDate" type="date" {...register("workDate")} />
        {errors.workDate ? <p className="text-sm text-red-600">{errors.workDate.message}</p> : null}
      </div>
      {message ? <p className="text-sm text-red-600">{message}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : mode === "create" ? "Assign shift" : "Update assignment"}
      </Button>
    </form>
  );
}
