import Link from "next/link";
import { requireManager } from "@/lib/guards";
import { getShifts } from "@/lib/data";
import { PageTitle } from "@/components/page-title";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteShiftButton } from "@/components/delete-shift-button";

export default async function ShiftsPage() {
  await requireManager();
  const shifts = await getShifts();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <PageTitle title="Shifts" description="Create and maintain shift templates." />
        <Link href="/shifts/new" className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white">
          Create shift
        </Link>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Start</TableHead>
                <TableHead>End</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shifts.map((shift) => (
                <TableRow key={shift.id}>
                  <TableCell className="font-medium">{shift.name}</TableCell>
                  <TableCell>{shift.startTime}</TableCell>
                  <TableCell>{shift.endTime}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/shifts/${shift.id}/edit`} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm">
                        Edit
                      </Link>
                      <DeleteShiftButton id={shift.id} name={shift.name} />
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
