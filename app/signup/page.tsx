"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { Spinner } from "@/components/Spinner";
import { Toast } from "@/components/Toast";

function passwordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[A-Z]/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return score >= 3 ? "Strong" : score >= 2 ? "Medium" : "Weak";
}

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const strength = useMemo(() => passwordStrength(password), [password]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, confirmPassword })
    });
    const data = (await response.json()) as { error?: string; message?: string };

    if (!response.ok) {
      setError(data.error ?? "Account creation failed");
      setLoading(false);
      return;
    }

    setSuccess(data.message ?? "Account created successfully");
    const pendingCode = window.localStorage.getItem("ascend:pendingGroupCode");
    setTimeout(() => router.push(pendingCode ? `/join/${pendingCode}` : "/onboarding"), 650);
  }

  return (
    <main className="flex min-h-screen flex-col bg-mist dark:bg-slate-950">
      <Toast message={error || success} type={error ? "error" : "success"} />
      <div className="flex flex-1 items-center px-3 py-6 sm:px-4 sm:py-8">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6">
            <div className="grid size-11 place-items-center rounded-lg bg-ink text-lg font-black text-white dark:bg-limeglow dark:text-slate-950">A</div>
            <h1 className="mt-4 text-2xl font-black text-ink dark:text-white sm:text-3xl">Create your Ascend account.</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Secure sign up with password hashing and persistent sessions.</p>
          </div>

          <form onSubmit={submit} className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <label className="mt-4 block text-sm font-bold text-slate-700 dark:text-slate-200">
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
            <div className="mt-2 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-500 dark:text-slate-400">Strength</span>
              <span className={strength === "Strong" ? "text-emerald-600" : strength === "Medium" ? "text-amber-600" : "text-rose-600"}>{strength}</span>
            </div>
            <label className="mt-4 block text-sm font-bold text-slate-700 dark:text-slate-200">
              Confirm password
              <input type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" />
            </label>

            <Button type="submit" disabled={loading} className="mt-6 w-full" icon={loading ? <Spinner /> : <UserPlus size={18} />}>
              {loading ? "Creating..." : "Sign up"}
            </Button>
            <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
              Already have an account? <Link className="font-bold text-ink dark:text-white" href="/login">Log in</Link>
            </p>
          </form>
        </div>
      </div>
      <Footer />
    </main>
  );
}
