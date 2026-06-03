"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { Spinner } from "@/components/Spinner";
import { Toast } from "@/components/Toast";

function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);

  useEffect(() => {
    async function validateToken() {
      if (!token) {
        setError("Reset link is invalid or expired");
        setValidating(false);
        return;
      }

      const response = await fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`, { cache: "no-store" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) setError(data.error ?? "Reset link is invalid or expired");
      else setTokenValid(true);
      setValidating(false);
    }

    validateToken();
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password, confirmPassword })
    });
    const data = (await response.json()) as { error?: string; message?: string };
    if (!response.ok) setError(data.error ?? "Password reset failed");
    else setMessage(data.message ?? "Password updated successfully");
    setLoading(false);
  }

  return (
    <>
      <Toast message={error || message} type={error ? "error" : "success"} />
      <form onSubmit={submit} className="mx-auto w-full max-w-md rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
        <h1 className="text-2xl font-black text-ink dark:text-white">Choose a new password</h1>
        {validating && (
          <div className="mt-5 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-sm font-bold text-slate-600 dark:bg-slate-950 dark:text-slate-300">
            <Spinner />
            Checking reset link...
          </div>
        )}
        <label className="mt-5 block text-sm font-bold text-slate-700 dark:text-slate-200">
          New password
          <input disabled={!tokenValid} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950" />
        </label>
        <label className="mt-4 block text-sm font-bold text-slate-700 dark:text-slate-200">
          Confirm password
          <input disabled={!tokenValid} type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950" />
        </label>
        <Button type="submit" disabled={loading || !tokenValid} className="mt-6 w-full" icon={loading ? <Spinner /> : <Save size={18} />}>
          {loading ? "Updating..." : "Update password"}
        </Button>
        <Link className="mt-4 block text-center text-sm font-bold text-ink dark:text-white" href="/login">Back to login</Link>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen flex-col bg-mist px-3 py-6 sm:px-4 sm:py-8 dark:bg-slate-950">
      <div className="flex flex-1 items-center">
        <Suspense fallback={<Spinner />}>
          <ResetPasswordForm />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}
