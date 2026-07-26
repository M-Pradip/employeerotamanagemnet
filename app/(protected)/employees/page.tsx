import Link from "next/link";
import { format } from "date-fns";
import { requireManager } from "@/lib/guards";
import { getEmployees } from "@/lib/data";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteEmployeeButton } from "@/components/delete-employee-button";

export default async function EmployeesPage() {
  await requireManager();
  const employees = await getEmployees();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <PageTitle title="Employees" description="Manage staff accounts and access roles." />
        <Link href="/employees/new" className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white">
          Add employee
        </Link>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell className="font-medium">{employee.fullName}</TableCell>
                  <TableCell>{employee.email}</TableCell>
                  <TableCell>{employee.role}</TableCell>
                  <TableCell>{employee.department || "-"}</TableCell>
                  <TableCell>{format(employee.createdAt, "MMM d, yyyy")}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/employees/${employee.id}/edit`}
                        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                      >
                        Edit
                      </Link>
                      <DeleteEmployeeButton id={employee.id} name={employee.fullName} />
                    </div>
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
