import { requireManager } from "@/lib/guards";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { ShiftForm } from "@/components/forms/shift-form";

export default async function NewShiftPage() {
  await requireManager();

  return (
    <div className="space-y-6">
      <PageTitle title="Create shift" description="Define a new shift template." />
      <Card>
        <CardContent className="pt-6">
          <ShiftForm mode="create" onSuccessPath="/shifts" />
        </CardContent>
      </Card>
    </div>
  );
}
