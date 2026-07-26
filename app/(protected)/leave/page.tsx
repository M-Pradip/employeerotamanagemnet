import { format } from "date-fns";
import { requireManager } from "@/lib/guards";
import { getLeaveRequests } from "@/lib/data";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { LeaveStatusActions } from "@/components/leave-status-actions";

export default async function LeavePage() {
  await requireManager();
  const requests = await getLeaveRequests();

  return (
    <div className="space-y-6">
      <PageTitle title="Leave requests" description="Review and process employee leave submissions." />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.employee.fullName}</TableCell>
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
                  <TableCell className="text-right">
                    {request.status === "Pending" ? <LeaveStatusActions id={request.id} /> : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
