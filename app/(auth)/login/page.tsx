import { LoginForm } from "@/components/forms/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-slate-700 shadow-sm">
          <p className="font-semibold text-slate-900">Demo credentials</p>
          <p className="mt-2">
            Manager: <span className="font-medium">manager@example.com</span> / <span className="font-medium">password123</span>
          </p>
          <p className="mt-1">
            Employee: <span className="font-medium">employee1@example.com</span> / <span className="font-medium">password123</span>
          </p>
        </div>
        <div className="rounded-2xl border bg-white p-8 shadow-sm">
        <div className="mb-6 space-y-2">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Employee Rota</p>
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="text-sm text-slate-500">Use the seeded credentials to enter the manager or employee portal.</p>
        </div>
        <LoginForm />
        </div>
      </div>
    </div>
  );
}
