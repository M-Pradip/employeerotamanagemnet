"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { employeeSchema, employeeUpdateSchema } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createEmployee, updateEmployee } from "@/actions/employee-actions";

type EmployeeFormValues = z.infer<typeof employeeSchema>;
type EmployeeUpdateValues = z.infer<typeof employeeUpdateSchema>;

type Props = {
  mode: "create" | "edit";
  initialValues?: Partial<EmployeeUpdateValues>;
  onSuccessPath: string;
  employeeId?: string;
};

export function EmployeeForm({ mode, initialValues, onSuccessPath, employeeId }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const schema = mode === "create" ? employeeSchema : employeeUpdateSchema;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmployeeFormValues | EmployeeUpdateValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: initialValues?.fullName ?? "",
      email: initialValues?.email ?? "",
      password: "",
      role: initialValues?.role ?? "Employee",
      department: initialValues?.department ?? "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    setMessage("");
    startTransition(async () => {
      const result =
        mode === "create"
          ? await createEmployee(values)
          : await updateEmployee(employeeId ?? "", values);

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
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" {...register("fullName")} />
          {errors.fullName ? <p className="text-sm text-red-600">{errors.fullName.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...register("email")} />
          {errors.email ? <p className="text-sm text-red-600">{errors.email.message}</p> : null}
        </div>
      </div>

      {mode === "create" ? (
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" {...register("password" as const)} />
          {"password" in errors && errors.password ? (
            <p className="text-sm text-red-600">{errors.password.message}</p>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <select
            id="role"
            className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            {...register("role")}
          >
            <option value="Employee">Employee</option>
            <option value="Manager">Manager</option>
          </select>
          {errors.role ? <p className="text-sm text-red-600">{errors.role.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Input id="department" {...register("department")} />
          {errors.department ? <p className="text-sm text-red-600">{errors.department.message}</p> : null}
        </div>
      </div>

      {message ? <p className="text-sm text-red-600">{message}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : mode === "create" ? "Create employee" : "Update employee"}
      </Button>
    </form>
  );
}
