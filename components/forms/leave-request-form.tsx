"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { leaveRequestSchema } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createLeaveRequest } from "@/actions/leave-actions";

type LeaveValues = z.infer<typeof leaveRequestSchema>;

export function LeaveRequestForm({ onSuccessPath }: { onSuccessPath: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LeaveValues>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: {
      startDate: "",
      endDate: "",
      reason: "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    setMessage("");
    startTransition(async () => {
      const result = await createLeaveRequest(values);
      if (!result.success) {
        setMessage(result.message);
        return;
      }
      router.push(onSuccessPath);
      router.refresh();
    });
  });

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start date</Label>
          <Input id="startDate" type="date" {...register("startDate")} />
          {errors.startDate ? <p className="text-sm text-red-600">{errors.startDate.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">End date</Label>
          <Input id="endDate" type="date" {...register("endDate")} />
          {errors.endDate ? <p className="text-sm text-red-600">{errors.endDate.message}</p> : null}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="reason">Reason</Label>
        <Textarea id="reason" {...register("reason")} />
        {errors.reason ? <p className="text-sm text-red-600">{errors.reason.message}</p> : null}
      </div>
      {message ? <p className="text-sm text-red-600">{message}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Submitting..." : "Submit leave request"}
      </Button>
    </form>
  );
}
