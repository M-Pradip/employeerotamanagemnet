import { Sidebar } from "@/components/sidebar";
import { requireUser } from "@/lib/guards";
import Link from "next/link";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireUser();

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <div className="w-full lg:w-72">
        <Sidebar role={session.user.role} />
      </div>
      <main className="flex-1 p-4 lg:p-8">
        <div className="sticky top-4 z-20 mb-6 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-md shadow-slate-200/60 backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Navigation</p>
              <p className="text-sm text-slate-600">
                {session.user.role} portal
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/dashboard"
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-200 hover:bg-blue-700"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
