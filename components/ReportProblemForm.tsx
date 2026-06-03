"use client";

import { FormEvent, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";
import { Toast } from "@/components/Toast";

export function ReportProblemForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/support/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message })
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(data.error ?? "Report failed to send");

      setNotice(data.message ?? "Thanks. Your report was sent to support.");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Report failed to send. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-5 rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
      <Toast message={error || notice} type={error ? "error" : "success"} />
      <h2 className="font-black">Report a problem</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
        Tell us what went wrong and we will send it to support.ascendapp@gmail.com.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
          Name
          <input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" placeholder="Your name" />
        </label>
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
          Email
          <input value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" placeholder="you@example.com" type="email" />
        </label>
      </div>
      <label className="mt-3 block text-sm font-bold text-slate-700 dark:text-slate-200">
        What happened?
        <textarea value={message} onChange={(event) => setMessage(event.target.value)} className="mt-2 min-h-28 w-full resize-none rounded-lg border border-slate-200 bg-white p-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" placeholder="Describe the bug, page, or action that failed." />
      </label>
      <Button type="submit" disabled={loading} className="mt-3 w-full sm:w-auto" icon={loading ? <Spinner /> : <Send size={17} />}>
        {loading ? "Sending..." : "Send report"}
      </Button>
    </form>
  );
}

