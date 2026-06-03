"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, LogOut, Save, Trash2, TriangleAlert, User } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { Spinner } from "@/components/Spinner";
import { Toast } from "@/components/Toast";
import { clearState, defaultState, hasValidSession, loadState, saveState, syncStateToDatabase } from "@/lib/store";
import type { AppState } from "@/lib/types";

const goalOptions = ["fitness", "studying", "productivity", "money", "self-care"];

export default function SettingsPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState>(defaultState);
  const [name, setName] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function hydrate() {
      if (!(await hasValidSession())) {
        router.push("/login");
        return;
      }
      const loaded = loadState();
      if (!loaded.user) {
        router.push("/login");
        return;
      }
      setState(loaded);
      setName(loaded.user.name);
      setGoals(loaded.user.goals);
      document.documentElement.classList.toggle("dark", loaded.user.darkMode);
    }
    hydrate();
  }, [router]);

  function toggleGoal(goal: string) {
    setGoals((current) => (current.includes(goal) ? current.filter((item) => item !== goal) : [...current, goal]));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!state.user) return;
    if (!name.trim()) {
      setError("Add a name before saving settings.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");
    const nextState = {
      ...state,
      user: {
        ...state.user,
        name: name.trim(),
        goals,
        schedulePreference: `${state.user.schedulePreference.split(";")[0]}; focus areas: ${goals.join(", ")}`
      }
    };

    saveState(nextState);
    setState(nextState);
    try {
      await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() })
      });
      await syncStateToDatabase(nextState);
      setMessage("Settings saved");
    } catch {
      setError("Settings saved on this device. Cloud sync failed, but your changes are not lost.");
    }
    setSaving(false);
  }

  async function logout() {
    clearState();
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  async function deleteAccount() {
    if (!window.confirm("Delete your Ascend account and all task data permanently?")) return;
    setError("");
    const response = await fetch("/api/user/delete", { method: "DELETE" });
    if (!response.ok) {
      setError("Account could not be deleted. Try again.");
      return;
    }
    clearState();
    router.push("/");
  }

  return (
    <main className="flex min-h-screen flex-col bg-mist text-ink dark:bg-slate-950 dark:text-white">
      <Toast message={error || message} type={error ? "error" : "success"} />
      <div className="mx-auto w-full max-w-lg flex-1 px-3 py-5 sm:px-4 sm:py-6">
        <header className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="grid size-11 place-items-center rounded-lg bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 dark:bg-slate-900 dark:ring-slate-800"
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-coral">Ascend</p>
            <h1 className="text-2xl font-black">Settings</h1>
          </div>
        </header>

        <form onSubmit={save} className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/20">
              <TriangleAlert size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none transition focus:border-ink dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <section className="mt-5">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Main goals</p>
            <div className="mt-3 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:grid-cols-3">
              {goalOptions.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleGoal(goal)}
                  className={`min-h-12 rounded-lg px-3 text-sm font-bold capitalize ring-1 transition hover:-translate-y-0.5 ${
                    goals.includes(goal)
                      ? "bg-ink text-white ring-ink dark:bg-limeglow dark:text-slate-950 dark:ring-limeglow"
                      : "bg-white text-slate-600 ring-slate-200 dark:bg-slate-950 dark:text-slate-300 dark:ring-slate-700"
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </section>

          <Button type="submit" disabled={saving} className="mt-6 w-full" icon={saving ? <Spinner /> : <Save size={18} />}>
            {saving ? "Saving..." : "Save settings"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push("/profile")} className="mt-3 w-full" icon={<User size={18} />}>
            Profile and password
          </Button>
          <Button type="button" variant="danger" onClick={logout} className="mt-3 w-full" icon={<LogOut size={18} />}>
            Logout
          </Button>
          <Button type="button" variant="ghost" onClick={deleteAccount} className="mt-3 w-full text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10" icon={<Trash2 size={18} />}>
            Delete Account
          </Button>
        </form>
      </div>
      <Footer />
    </main>
  );
}
