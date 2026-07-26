import { requireManager } from "@/lib/guards";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { EmployeeForm } from "@/components/forms/employee-form";

export default async function NewEmployeePage() {
  await requireManager();

  return (
    <div className="space-y-6">
      <PageTitle title="Add employee" description="Create a new employee account." />
      <Card>
        <CardContent className="pt-6">
          <EmployeeForm mode="create" onSuccessPath="/employees" />
        </CardContent>
      </Card>
    </div>
  );
}
