"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { shiftSchema } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createShift, updateShift } from "@/actions/shift-actions";

type ShiftValues = z.infer<typeof shiftSchema>;

type Props = {
  mode: "create" | "edit";
  initialValues?: Partial<ShiftValues>;
  onSuccessPath: string;
  shiftId?: string;
};

export function ShiftForm({ mode, initialValues, onSuccessPath, shiftId }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShiftValues>({
    resolver: zodResolver(shiftSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      startTime: initialValues?.startTime ?? "",
      endTime: initialValues?.endTime ?? "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    setMessage("");
    startTransition(async () => {
      const result = mode === "create" ? await createShift(values) : await updateShift(shiftId ?? "", values);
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
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register("name")} />
        {errors.name ? <p className="text-sm text-red-600">{errors.name.message}</p> : null}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startTime">Start time</Label>
          <Input id="startTime" type="time" {...register("startTime")} />
          {errors.startTime ? <p className="text-sm text-red-600">{errors.startTime.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="endTime">End time</Label>
          <Input id="endTime" type="time" {...register("endTime")} />
          {errors.endTime ? <p className="text-sm text-red-600">{errors.endTime.message}</p> : null}
        </div>
      </div>
      {message ? <p className="text-sm text-red-600">{message}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : mode === "create" ? "Create shift" : "Update shift"}
      </Button>
    </form>
  );
}
