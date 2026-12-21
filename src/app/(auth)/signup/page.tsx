import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { landingPath } from "@/lib/auth/permissions";
import { SignupForm } from "./signup-form";

export default async function SignupPage() {
  const ctx = await getSession();
  if (ctx) redirect(landingPath(ctx.role));

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-4">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl"
      />
      <div className="relative w-full max-w-sm">
        <div className="mb-6 text-center text-white">
          <h1 className="text-2xl font-semibold tracking-tight">Activate your account</h1>
          <p className="mt-1 text-sm text-slate-400">
            Enter your membership number and the email your Treasurer has on file to verify it&apos;s you, then
            set a password.
          </p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-black/5">
          <SignupForm />
        </div>
        <p className="mt-4 text-center text-sm text-slate-400">
          Already activated?{" "}
          <Link href="/login" className="text-white underline underline-offset-2 hover:text-emerald-300">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
