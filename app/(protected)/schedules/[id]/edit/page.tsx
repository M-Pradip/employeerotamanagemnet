import { notFound } from "next/navigation";
import { format } from "date-fns";
import { requireManager } from "@/lib/guards";
import { getEmployees, getSchedule, getShifts } from "@/lib/data";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { ScheduleForm } from "@/components/forms/schedule-form";

export default async function EditSchedulePage({ params }: { params: Promise<{ id: string }> }) {
  await requireManager();
  const { id } = await params;
  const [schedule, employees, shifts] = await Promise.all([getSchedule(id), getEmployees(), getShifts()]);
  if (!schedule) notFound();

  return (
    <div className="space-y-6">
      <PageTitle title="Edit schedule" description="Update the employee assignment." />
      <Card>
        <CardContent className="pt-6">
          <ScheduleForm
            mode="edit"
            scheduleId={schedule.id}
            employees={employees}
            shifts={shifts}
            initialValues={{
              employeeId: schedule.employeeId,
              shiftId: schedule.shiftId,
              workDate: format(schedule.workDate, "yyyy-MM-dd"),
            }}
            onSuccessPath="/schedules"
          />
        </CardContent>
      </Card>
    </div>
  );
}
