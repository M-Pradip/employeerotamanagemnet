import { notFound } from "next/navigation";
import { requireManager } from "@/lib/guards";
import { getShift } from "@/lib/data";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { ShiftForm } from "@/components/forms/shift-form";

export default async function EditShiftPage({ params }: { params: Promise<{ id: string }> }) {
  await requireManager();
  const { id } = await params;
  const shift = await getShift(id);
  if (!shift) notFound();

  return (
    <div className="space-y-6">
      <PageTitle title="Edit shift" description="Update the shift template." />
      <Card>
        <CardContent className="pt-6">
          <ShiftForm
            mode="edit"
            shiftId={shift.id}
            initialValues={{
              name: shift.name,
              startTime: shift.startTime,
              endTime: shift.endTime,
            }}
            onSuccessPath="/shifts"
          />
        </CardContent>
      </Card>
    </div>
  );
}
