"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { Spinner } from "@/components/Spinner";
import { Toast } from "@/components/Toast";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(searchParams.get("error") === "invalid-verification" ? "Verification link is invalid." : "");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, remember })
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Invalid email or password");
      setLoading(false);
      return;
    }
    const pendingCode = window.localStorage.getItem("ascend:pendingGroupCode");
    router.push(pendingCode ? `/join/${pendingCode}` : "/dashboard");
  }

  return (
    <>
      <Toast message={error} type="error" />
      <form onSubmit={submit} className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" />
        </label>
        <label className="mt-4 block text-sm font-bold text-slate-700 dark:text-slate-200">
          Password
          <div className="mt-2 flex h-12 rounded-lg border border-slate-200 bg-white focus-within:border-ink dark:border-slate-700 dark:bg-slate-950">
            <input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} className="min-w-0 flex-1 rounded-lg bg-transparent px-3 outline-none" />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="grid w-12 place-items-center" aria-label="Show or hide password">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>
        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <label className="flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="size-4 accent-slate-950 dark:accent-limeglow" />
            Remember me
          </label>
          <Link className="font-bold text-ink dark:text-white" href="/forgot-password">Forgot?</Link>
        </div>
        <Button type="submit" disabled={loading} className="mt-6 w-full" icon={loading ? <Spinner /> : <LogIn size={18} />}>
          {loading ? "Logging in..." : "Log in"}
        </Button>
        <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
          New here? <Link className="font-bold text-ink dark:text-white" href="/signup">Create account</Link>
        </p>
      </form>
    </>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col bg-mist dark:bg-slate-950">
      <div className="flex flex-1 items-center px-3 py-6 sm:px-4 sm:py-8">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6">
            <div className="grid size-11 place-items-center rounded-lg bg-ink text-lg font-black text-white dark:bg-limeglow dark:text-slate-950">A</div>
            <h1 className="mt-4 text-2xl font-black text-ink dark:text-white sm:text-3xl">Welcome back.</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Log in to keep your streaks and daily plan moving.</p>
          </div>
          <Suspense fallback={<Spinner />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
      <Footer />
    </main>
  );
}
