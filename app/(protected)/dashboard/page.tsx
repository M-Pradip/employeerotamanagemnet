import Link from "next/link";
import {
  addDays,
  addWeeks,
  endOfWeek,
  format,
  isAfter,
  parseISO,
  startOfDay,
  startOfWeek,
} from "date-fns";
import { requireUser } from "@/lib/guards";
import { getDashboardCounts, getLeaveRequests, getSchedules } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageTitle } from "@/components/page-title";
import { Button } from "@/components/ui/button";

function resolveDate(rawDate?: string) {
  return rawDate ? parseISO(rawDate) : new Date();
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const session = await requireUser();
  const params = await searchParams;
  const baseDate = resolveDate(params.date);

  if (session.user.role === "Manager") {
    const counts = await getDashboardCounts();
    const weekStart = startOfWeek(baseDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(baseDate, { weekStartsOn: 1 });
    const previousWeek = addWeeks(weekStart, -1);
    const nextWeek = addWeeks(weekStart, 1);
    const weekSchedules = await getSchedules({ from: weekStart, to: weekEnd });

    const cards = [
      { label: "Total employees", value: counts.employees },
      { label: "Total shifts", value: counts.shifts },
      { label: "Total schedules", value: counts.schedules },
      { label: "Pending leave requests", value: counts.pendingLeaves },
    ];

    return (
      <div className="space-y-6">
        <PageTitle title="Dashboard" description="Manager overview of the rota system." />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <Card key={card.label}>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-slate-500">{card.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold text-slate-950">{card.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">This week&apos;s rota</CardTitle>
              <p className="text-sm text-slate-500">
                {format(weekStart, "MMM d")} - {format(weekEnd, "MMM d, yyyy")}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/dashboard?date=${format(previousWeek, "yyyy-MM-dd")}`}>
                <Button variant="outline" size="sm">
                  Previous week
                </Button>
              </Link>
              <Link href={`/dashboard?date=${format(new Date(), "yyyy-MM-dd")}`}>
                <Button variant="secondary" size="sm">
                  Today
                </Button>
              </Link>
              <Link href={`/dashboard?date=${format(nextWeek, "yyyy-MM-dd")}`}>
                <Button size="sm">Next week</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 xl:grid-cols-7">
              {Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)).map((day) => {
                const daySchedules = weekSchedules.filter(
                  (schedule) => format(schedule.workDate, "yyyy-MM-dd") === format(day, "yyyy-MM-dd")
                );

                return (
                  <div key={day.toISOString()} className="min-h-48 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="mb-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{format(day, "EEE")}</p>
                      <p className="text-sm font-semibold text-slate-900">{format(day, "MMM d")}</p>
                    </div>
                    <div className="space-y-2">
                      {daySchedules.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-4 text-sm text-slate-500">
                          No shifts
                        </div>
                      ) : (
                        daySchedules.map((schedule) => (
                          <div
                            key={schedule.id}
                            className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm shadow-sm"
                          >
                            <p className="font-semibold text-slate-950">{schedule.employee.fullName}</p>
                            <p className="text-slate-700">
                              {schedule.shift.name} {schedule.shift.startTime} - {schedule.shift.endTime}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href="/employees/new" className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white shadow-sm">
              Add employee
            </Link>
            <Link href="/shifts/new" className="rounded-md bg-emerald-600 px-4 py-2 text-sm text-white shadow-sm">
              Create shift
            </Link>
            <Link href="/schedules" className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white shadow-sm">
              Assign schedule
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const today = startOfDay(new Date());
  const upcomingSchedules = (await getSchedules({ employeeId: session.user.id })).filter((schedule) =>
    isAfter(schedule.workDate, today) || format(schedule.workDate, "yyyy-MM-dd") === format(today, "yyyy-MM-dd")
  );
  const leaveRequests = await getLeaveRequests({ employeeId: session.user.id });

  return (
    <div className="space-y-6">
      <PageTitle title="Dashboard" description="Your upcoming shifts and leave status." />
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming shifts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingSchedules.slice(0, 5).map((schedule) => (
              <div
                key={schedule.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <div>
                  <p className="font-medium">{schedule.shift.name}</p>
                  <p className="text-sm text-slate-500">{format(schedule.workDate, "MMM d, yyyy")}</p>
                </div>
                <Badge className="border border-blue-200 bg-blue-50 text-blue-700">
                  {schedule.shift.startTime} - {schedule.shift.endTime}
                </Badge>
              </div>
            ))}
            {upcomingSchedules.length === 0 ? <p className="text-sm text-slate-500">No upcoming shifts found.</p> : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Leave request status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {leaveRequests.slice(0, 5).map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <div>
                  <p className="font-medium">
                    {format(request.startDate, "MMM d, yyyy")} - {format(request.endDate, "MMM d, yyyy")}
                  </p>
                  <p className="text-sm text-slate-500">{request.reason}</p>
                </div>
                <Badge
                  className={
                    request.status === "Approved"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : request.status === "Rejected"
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                  }
                >
                  {request.status}
                </Badge>
              </div>
            ))}
            {leaveRequests.length === 0 ? <p className="text-sm text-slate-500">No leave requests found.</p> : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
