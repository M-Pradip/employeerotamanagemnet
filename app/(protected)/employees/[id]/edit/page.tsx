import { notFound } from "next/navigation";
import { requireManager } from "@/lib/guards";
import { getEmployee } from "@/lib/data";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { EmployeeForm } from "@/components/forms/employee-form";

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  await requireManager();
  const { id } = await params;
  const employee = await getEmployee(id);
  if (!employee) notFound();

  return (
    <div className="space-y-6">
      <PageTitle title="Edit employee" description="Update employee details." />
      <Card>
        <CardContent className="pt-6">
          <EmployeeForm
            mode="edit"
            employeeId={employee.id}
            initialValues={{
              fullName: employee.fullName,
              email: employee.email,
              role: employee.role,
              department: employee.department ?? "",
            }}
            onSuccessPath="/employees"
          />
        </CardContent>
      </Card>
    </div>
  );
}
