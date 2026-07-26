import { format, parseISO } from "date-fns";
import Link from "next/link";
import { getDaysInRange, getMonthRange, getWeekRange } from "@/lib/date";
import { requireRole } from "@/lib/guards";
import { Role } from "@prisma/client";
import { getSchedules } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageTitle } from "@/components/page-title";

function buildRange(view: string | undefined, rawDate: string | undefined) {
  const date = rawDate ? parseISO(rawDate) : new Date();
  return view === "monthly" ? getMonthRange(date) : getWeekRange(date);
}

export default async function MySchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; date?: string }>;
}) {
  const session = await requireRole(Role.Employee);
  const params = await searchParams;
  const { start, end } = buildRange(params.view, params.date);
  const schedules = await getSchedules({ employeeId: session.user.id, from: start, to: end });
  const days = getDaysInRange(start, end);

  return (
    <div className="space-y-6">
      <PageTitle title="My schedule" description="Your assigned shifts by week or month." />
      <div className="flex gap-2">
        <Link
          href={`/my-schedule?view=weekly${params.date ? `&date=${params.date}` : ""}`}
          className={`rounded-md border px-3 py-2 text-sm ${params.view !== "monthly" ? "bg-slate-900 text-white" : ""}`}
        >
          Weekly
        </Link>
        <Link
          href={`/my-schedule?view=monthly${params.date ? `&date=${params.date}` : ""}`}
          className={`rounded-md border px-3 py-2 text-sm ${params.view === "monthly" ? "bg-slate-900 text-white" : ""}`}
        >
          Monthly
        </Link>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Shift</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {days.map((day) => {
                const daySchedules = schedules.filter(
                  (schedule) => format(schedule.workDate, "yyyy-MM-dd") === format(day, "yyyy-MM-dd")
                );

                if (daySchedules.length === 0) {
                  return (
                    <TableRow key={day.toISOString()}>
                      <TableCell>{format(day, "MMM d, yyyy")}</TableCell>
                      <TableCell colSpan={3}>
                        <Badge className="bg-slate-100 text-slate-600">No shift</Badge>
                      </TableCell>
                    </TableRow>
                  );
                }

                return daySchedules.map((schedule, index) => (
                  <TableRow key={schedule.id}>
                    <TableCell>{index === 0 ? format(day, "MMM d, yyyy") : ""}</TableCell>
                    <TableCell className="font-medium">{schedule.shift.name}</TableCell>
                    <TableCell>
                      {schedule.shift.startTime} - {schedule.shift.endTime}
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-emerald-50 text-emerald-700">Assigned</Badge>
                    </TableCell>
                  </TableRow>
                ));
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
