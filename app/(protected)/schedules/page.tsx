import { parseISO } from "date-fns";
import { requireManager } from "@/lib/guards";
import { getEmployees, getLeaveRequests, getShifts, getSchedules } from "@/lib/data";
import { getMonthRange } from "@/lib/date";
import { PageTitle } from "@/components/page-title";
import { ScheduleCalendar } from "@/components/schedule-calendar";

function resolveMonth(rawDate: string | undefined) {
  return rawDate ? parseISO(rawDate) : new Date();
}

export default async function SchedulesPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  await requireManager();
  const params = await searchParams;
  const month = resolveMonth(params.date);
  const { start, end } = getMonthRange(month);

  const [employees, shifts, schedules, leaveRequests] = await Promise.all([
    getEmployees(),
    getShifts(),
    getSchedules({ from: start, to: end }),
    getLeaveRequests(),
  ]);

  return (
    <div className="space-y-6">
      <PageTitle
        title="Schedules"
        description="Google Calendar-style shift planning. Click an empty slot to assign an employee."
      />
      <ScheduleCalendar
        initialMonth={month.toISOString()}
        employees={employees}
        shifts={shifts}
        schedules={schedules}
        leaveRequests={leaveRequests}
      />
    </div>
  );
}
