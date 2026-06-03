"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { Spinner } from "@/components/Spinner";
import { Toast } from "@/components/Toast";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    const data = (await response.json()) as { error?: string; message?: string };
    if (!response.ok) setError(data.error ?? "Unable to send reset link");
    else setMessage(data.message ?? "If that email exists, a reset link has been sent.");
    setLoading(false);
  }

  return (
    <main className="flex min-h-screen flex-col bg-mist dark:bg-slate-950">
      <Toast message={error || message} type={error ? "error" : "success"} />
      <div className="flex flex-1 items-center px-3 py-6 sm:px-4 sm:py-8">
        <form onSubmit={submit} className="mx-auto w-full max-w-md rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
          <h1 className="text-2xl font-black text-ink dark:text-white">Reset your password</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Enter your email and Ascend will send a secure reset link if the account exists.</p>
          <label className="mt-5 block text-sm font-bold text-slate-700 dark:text-slate-200">
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <Button type="submit" disabled={loading} className="mt-6 w-full" icon={loading ? <Spinner /> : <Mail size={18} />}>
            {loading ? "Sending..." : "Send reset link"}
          </Button>
          <Link className="mt-4 block text-center text-sm font-bold text-ink dark:text-white" href="/login">Back to login</Link>
        </form>
      </div>
      <Footer />
    </main>
  );
}
