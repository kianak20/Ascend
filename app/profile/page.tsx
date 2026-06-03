"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { Spinner } from "@/components/Spinner";
import { StatCard } from "@/components/StatCard";
import { Toast } from "@/components/Toast";
import { Flame, CheckCircle2 } from "lucide-react";
import { goalCompletedToday, hasValidSession, loadState, saveState, syncStateToDatabase } from "@/lib/store";
import type { AppState } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function hydrate() {
      if (!(await hasValidSession())) {
        router.push("/login");
        return;
      }
      const loaded = loadState();
      setState(loaded);
      setName(loaded.user?.name ?? "");
    }
    hydrate();
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, currentPassword, newPassword, confirmPassword })
    });
    const data = (await response.json()) as { error?: string; message?: string };
    if (!response.ok) {
      setError(data.error ?? "Profile update failed");
      setLoading(false);
      return;
    }
    if (state?.user) {
      const nextState = { ...state, user: { ...state.user, name } };
      setState(nextState);
      saveState(nextState);
      syncStateToDatabase(nextState).catch(() => undefined);
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage(data.message ?? "Profile updated");
    setLoading(false);
  }

  const totalCompleted = state?.goals.reduce((sum, goal) => sum + goal.completions.length, 0) ?? 0;
  const currentStreak = state?.goals.reduce((sum, goal) => sum + goal.streak, 0) ?? 0;

  return (
    <main className="flex min-h-screen flex-col bg-mist text-ink dark:bg-slate-950 dark:text-white">
      <Toast message={error || message} type={error ? "error" : "success"} />
      <div className="flex-1 px-3 py-5 sm:px-4 sm:py-6">
        <div className="mx-auto max-w-3xl">
          <header className="mb-6 flex items-center justify-between">
            <button type="button" onClick={() => router.push("/dashboard")} className="grid size-11 place-items-center rounded-lg bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-2xl font-black">Profile</h1>
          </header>

          <div className="grid gap-3 min-[420px]:grid-cols-2">
            <StatCard label="Tasks completed" value={totalCompleted} detail={`${state?.goals.filter(goalCompletedToday).length ?? 0} done today`} icon={<CheckCircle2 size={20} />} />
            <StatCard label="Current streak" value={currentStreak} detail="Across active goals" icon={<Flame size={20} />} />
          </div>

          <form onSubmit={submit} className="mt-5 rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">{state?.user?.email}</p>
            <label className="mt-4 block text-sm font-bold">
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
              <h2 className="font-black">Change password</h2>
              <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="mt-3 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" placeholder="Current password" />
              <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="mt-3 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" placeholder="New password" />
              <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-3 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950" placeholder="Confirm new password" />
            </div>
            <Button type="submit" disabled={loading} className="mt-5 w-full" icon={loading ? <Spinner /> : <Save size={18} />}>
              {loading ? "Saving..." : "Save profile"}
            </Button>
          </form>
        </div>
      </div>
      <Footer />
    </main>
  );
}
