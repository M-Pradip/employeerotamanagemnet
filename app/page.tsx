import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await auth();
  if (session?.user?.role === "Manager") redirect("/dashboard");
  if (session?.user?.role === "Employee") redirect("/dashboard");
  redirect("/login");
}
