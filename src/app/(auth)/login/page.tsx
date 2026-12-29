import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { landingPath } from "@/lib/auth/permissions";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  const ctx = await getSession();
  if (ctx) redirect(landingPath(ctx.role));
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center text-white">
          <h1 className="text-2xl font-semibold tracking-tight">Cooperative Management System</h1>
          <p className="mt-1 text-sm text-slate-400">Contributions, loans, purchases & payroll deductions</p>
        </div>
        <LoginForm />
        <p className="mt-4 text-center text-sm text-slate-400">
          A member who hasn&apos;t set a password yet?{" "}
          <Link href="/signup" className="text-white underline underline-offset-2 hover:text-slate-200">
            Activate your account
          </Link>
        </p>
      </div>
    </main>
  );
}
