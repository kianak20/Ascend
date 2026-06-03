"use client";

import { Check, Flame, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/Button";
import { goalCompletedToday, goalMissedToday } from "@/lib/store";
import type { Goal } from "@/lib/types";

export function GoalCard({
  goal,
  onComplete,
  onFail,
  onReset
}: {
  goal: Goal;
  onComplete: (goal: Goal) => void;
  onFail: (goal: Goal) => void;
  onReset: (goal: Goal) => void;
}) {
  const complete = goalCompletedToday(goal);
  const missed = goalMissedToday(goal);
  const progress = Math.min(100, (goal.streak / Math.max(goal.bestStreak || 7, 7)) * 100);

  return (
    <article className="animate-rise rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words text-base font-bold text-ink dark:text-white">{goal.title}</h3>
          <p className="mt-1 text-sm capitalize text-slate-500 dark:text-slate-400">
            {goal.frequency} · {goal.difficulty}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
          <Flame size={16} />
          {goal.streak}
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-full rounded-full bg-limeglow transition-all" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Best streak: {goal.bestStreak} days</p>

      <div className="mt-4 grid grid-cols-1 gap-2 min-[380px]:grid-cols-3">
        <Button
          type="button"
          disabled={complete}
          onClick={() => onComplete(goal)}
          icon={<Check size={17} />}
          className="px-2"
        >
          Done
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={missed}
          onClick={() => onFail(goal)}
          icon={<X size={17} />}
          className="px-2"
        >
          Miss
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => onReset(goal)}
          aria-label="Reset today's status"
          title="Reset today's status"
          icon={<RotateCcw size={17} />}
          className="px-2"
        >
          Reset
        </Button>
      </div>
    </article>
  );
}
