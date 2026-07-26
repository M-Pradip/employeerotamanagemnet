import { format } from "date-fns";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/guards";
import { getLeaveRequests } from "@/lib/data";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { LeaveRequestForm } from "@/components/forms/leave-request-form";

export default async function MyLeavePage() {
  const session = await requireRole(Role.Employee);
  const requests = await getLeaveRequests({ employeeId: session.user.id });

  return (
    <div className="space-y-6">
      <PageTitle title="My leave" description="Submit a leave request and review previous requests." />
      <Card>
        <CardContent className="pt-6">
          <LeaveRequestForm onSuccessPath="/my-leave" />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Period</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    {format(request.startDate, "MMM d, yyyy")} - {format(request.endDate, "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>{request.reason}</TableCell>
                  <TableCell>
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
                  </TableCell>
                  <TableCell>{format(request.createdAt, "MMM d, yyyy")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
