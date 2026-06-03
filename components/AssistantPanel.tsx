"use client";

import { Bot, Sparkles } from "lucide-react";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";

export function AssistantPanel({
  plan,
  loading,
  poweredByOpenAI,
  onPlanMyDay
}: {
  plan?: string;
  loading: boolean;
  poweredByOpenAI: boolean;
  onPlanMyDay: () => void;
}) {
  return (
    <section className="rounded-lg bg-ink p-4 text-white shadow-soft dark:bg-slate-900 dark:ring-1 dark:ring-slate-800">
      <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-start min-[420px]:justify-between">
        <div className="flex items-center gap-2">
          <Bot size={21} className="text-limeglow" />
          <h2 className="font-black">AI assistant</h2>
        </div>
        <span className="rounded-lg bg-white/10 px-2 py-1 text-xs font-bold text-white/80">
          {poweredByOpenAI ? "OpenAI" : "Local"}
        </span>
      </div>
      <p className="mt-2 text-sm leading-6 text-white/75">Get a simple schedule and task order for today.</p>
      <Button
        type="button"
        onClick={onPlanMyDay}
        disabled={loading}
        className="mt-4 w-full bg-limeglow text-slate-950 hover:bg-limeglow"
        icon={loading ? <Spinner /> : <Sparkles size={17} />}
      >
        {loading ? "Planning..." : "Plan My Day"}
      </Button>
      {plan && <pre className="mt-4 max-h-96 whitespace-pre-wrap rounded-lg bg-white/10 p-3 text-sm leading-6 text-white/90">{plan}</pre>}
    </section>
  );
}
