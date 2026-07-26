import { requireManager } from "@/lib/guards";
import { getEmployees, getShifts } from "@/lib/data";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { ScheduleForm } from "@/components/forms/schedule-form";

export default async function NewSchedulePage() {
  await requireManager();
  const [employees, shifts] = await Promise.all([getEmployees(), getShifts()]);

  return (
    <div className="space-y-6">
      <PageTitle title="Assign schedule" description="Assign an employee to a shift on a specific date." />
      <Card>
        <CardContent className="pt-6">
          <ScheduleForm mode="create" employees={employees} shifts={shifts} onSuccessPath="/schedules" />
        </CardContent>
      </Card>
    </div>
  );
}
