"use client";

import { CheckCircle2, Clock3, Flame, Trophy, TriangleAlert } from "lucide-react";
import { Button } from "@/components/Button";
import { GoalCard } from "@/components/GoalCard";
import { goalCompletedToday, goalMissedToday } from "@/lib/store";
import type { Goal } from "@/lib/types";

export function DailyCheckIn({
  goals,
  onComplete,
  onFail,
  onReset,
  onCreateTask
}: {
  goals: Goal[];
  onComplete: (goal: Goal) => void;
  onFail: (goal: Goal) => void;
  onReset: (goal: Goal) => void;
  onCreateTask: () => void;
}) {
  const completed = goals.filter(goalCompletedToday).length;
  const missed = goals.filter(goalMissedToday).length;
  const decided = completed + missed;
  const progress = goals.length ? Math.round((completed / goals.length) * 100) : 0;
  const urgencyGoal = goals.find((goal) => !goalCompletedToday(goal) && !goalMissedToday(goal) && goal.streak >= 2);

  return (
    <section className="space-y-4">
      <div className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
        <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-start min-[420px]:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={20} className="text-aqua" />
              <h2 className="text-lg font-black">Daily Check-In</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {decided}/{goals.length} tasks marked · {completed} complete · {missed} missed
            </p>
          </div>
          <div className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-black dark:bg-slate-800">{progress}%</div>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full rounded-full bg-limeglow transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {goals.length > 0 && decided === goals.length && (
          <div className="mt-4 flex items-start gap-3 rounded-lg bg-emerald-50 p-3 text-emerald-800 ring-1 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/20">
            <Trophy size={18} className="mt-0.5 shrink-0" />
            <p className="text-sm font-semibold">Check-in complete. Your streaks are updated and today is accounted for.</p>
          </div>
        )}

        {urgencyGoal && (
          <div className="mt-4 flex items-start gap-3 rounded-lg bg-amber-50 p-3 text-amber-800 ring-1 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-100 dark:ring-amber-500/20">
            <TriangleAlert size={18} className="mt-0.5 shrink-0" />
            <p className="text-sm font-bold">You are about to lose your {urgencyGoal.streak}-day streak for {urgencyGoal.title}.</p>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
            <div className="flex items-center gap-2 font-bold">
              <Flame size={16} />
              Streak update
            </div>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Complete tasks to extend streaks; missed tasks reset only that goal.</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
            <div className="flex items-center gap-2 font-bold">
              <Clock3 size={16} />
              End of day
            </div>
            <p className="mt-1 text-slate-500 dark:text-slate-400">When all tasks are marked, your daily summary appears here.</p>
          </div>
        </div>
      </div>

      {goals.length === 0 ? null : (
        <div className="grid gap-3 lg:grid-cols-2">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onComplete={onComplete} onFail={onFail} onReset={onReset} />
          ))}
        </div>
      )}

      {goals.length > 0 && (
        <Button type="button" variant="ghost" onClick={onCreateTask} className="w-full">
          Add another task
        </Button>
      )}
    </section>
  );
}
