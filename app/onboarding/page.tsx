"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, Clock, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/Button";
import { generateStarterGoals, hasValidSession, loadState, loadStateFromDatabase, saveState, syncStateToDatabase } from "@/lib/store";

const goalOptions = ["fitness", "studying", "productivity", "money", "self-care"];

export default function OnboardingPage() {
  const router = useRouter();
  const [goals, setGoals] = useState<string[]>(["fitness", "productivity"]);
  const [goalCount, setGoalCount] = useState(3);
  const [startTime, setStartTime] = useState("07:30");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [hydratedState, setHydratedState] = useState<ReturnType<typeof loadState> | null>(null);

  useEffect(() => {
    async function hydrate() {
      if (!(await hasValidSession())) {
        router.push("/login");
        return;
      }
      const state = (await loadStateFromDatabase().catch(() => null)) ?? loadState();
      if (!state.user) {
        router.push("/login");
        return;
      }
      saveState(state);
      setHydratedState(state);
      setGoals(state.user.goals.length ? state.user.goals : ["fitness", "productivity"]);
      setGoalCount(state.user.targetGoalCount || 3);
      setStartTime(state.user.startTime || "07:30");
    }
    hydrate();
  }, [router]);

  function toggleGoal(goal: string) {
    setGoals((current) => (current.includes(goal) ? current.filter((item) => item !== goal) : [...current, goal]));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (goals.length === 0) {
      setError("Choose at least one goal area so Ascend can personalize your first tasks.");
      return;
    }

    const state = hydratedState ?? loadState();
    if (!state.user) {
      setError("Your session expired. Please log in again.");
      router.push("/login");
      return;
    }

    setSaving(true);
    try {
      const starterGoals = generateStarterGoals(goals, goalCount);
      const nextState = {
        ...state,
        user: {
          ...state.user,
          goals,
          targetGoalCount: goalCount,
          startTime,
          schedulePreference: `Starts day at ${startTime}; focus areas: ${goals.join(", ")}`,
          onboardingComplete: true
        },
        goals: starterGoals
      };

      saveState(nextState);
      setHydratedState(nextState);
      await syncStateToDatabase(nextState);
      router.push("/dashboard");
    } catch {
      setError("Starter tasks could not be saved. Refresh and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-mist px-3 py-6 sm:px-4 sm:py-8 dark:bg-slate-950">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg flex-col justify-center">
        <div className="mb-6">
          <div className="grid size-12 place-items-center rounded-lg bg-ink text-xl font-black text-white dark:bg-limeglow dark:text-slate-950">A</div>
          <h1 className="mt-5 text-3xl font-black text-ink dark:text-white">Make Ascend yours.</h1>
          <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
            Three quick answers and your first accountability plan is ready.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
          {error && <p className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">{error}</p>}

          <section>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
              <Target size={18} />
              What are your main goals?
            </div>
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

          <section>
            <label className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
              <Sparkles size={18} />
              How many goals do you want to track?
            </label>
            <input
              type="range"
              min="2"
              max="5"
              value={goalCount}
              onChange={(event) => setGoalCount(Number(event.target.value))}
              className="mt-4 w-full accent-slate-950 dark:accent-limeglow"
            />
            <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">{goalCount} goals</p>
          </section>

          <section>
            <label className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
              <Clock size={18} />
              What time do you usually start your day?
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              className="mt-3 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 text-ink outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </section>

          <Button type="submit" disabled={saving || !hydratedState} className="w-full" icon={<ArrowRight size={18} />}>
            {saving ? "Building plan..." : "Generate my starter tasks"}
          </Button>
        </form>
      </div>
    </main>
  );
}
