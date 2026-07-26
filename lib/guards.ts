import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Role } from "@prisma/client";

export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session;
}

export async function requireRole(role: Role) {
  const session = await requireUser();
  if (session.user.role !== role) redirect("/dashboard");
  return session;
}

export async function requireManager() {
  return requireRole(Role.Manager);
}
