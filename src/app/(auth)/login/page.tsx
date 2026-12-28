import Link from "next/link";
import { redirect } from "next/navigation";
import { Landmark, PiggyBank, ShieldCheck, Wallet } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { landingPath } from "@/lib/auth/permissions";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

const highlights = [
  { icon: PiggyBank, text: "Member savings and contributions in one place" },
  { icon: Wallet, text: "Loans, purchases and payroll deductions, tracked end to end" },
  { icon: ShieldCheck, text: "Maker-checker approvals with a full audit trail" },
];

export default async function LoginPage() {
  const ctx = await getSession();
  if (ctx) redirect(landingPath(ctx.role));
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel — desktop only */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl"
        />
        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 ring-1 ring-emerald-400/30">
            <Landmark className="h-5 w-5 text-emerald-300" aria-hidden />
          </span>
          <span className="text-lg font-semibold tracking-tight">Cooperative Management System</span>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">
            Run your cooperative with clarity and control.
          </h2>
          <ul className="mt-8 space-y-4">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm text-slate-300">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-slate-500">&copy; {new Date().getFullYear()} Cooperative Management System</p>
      </aside>

      {/* Form panel */}
      <section className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Landmark className="h-5 w-5 text-primary" aria-hidden />
            </span>
            <span className="font-semibold tracking-tight">Cooperative Management System</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Enter your credentials to access your account.</p>
          <div className="mt-8">
            <LoginForm />
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Member without a password yet?{" "}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              Activate your account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
