"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SignOutButton } from "@/components/signout-button";

type NavItem = {
  href: string;
  label: string;
};

const managerNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/employees", label: "Employees" },
  { href: "/shifts", label: "Shifts" },
  { href: "/schedules", label: "Schedules" },
  { href: "/leave", label: "Leave" },
];

const employeeNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/my-schedule", label: "My Schedule" },
  { href: "/my-leave", label: "My Leave" },
];

export function Sidebar({ role }: { role: "Manager" | "Employee" }) {
  const pathname = usePathname();
  const items = role === "Manager" ? managerNav : employeeNav;

  return (
    <aside className="flex h-full w-full max-w-xs flex-col border-r bg-white p-4">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Rota System</p>
        <h2 className="mt-2 text-lg font-semibold text-slate-950">{role} Portal</h2>
      </div>
      <nav className="space-y-1">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "block rounded-md px-3 py-2 text-sm font-medium",
                active ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-6">
        <SignOutButton />
      </div>
    </aside>
  );
}
