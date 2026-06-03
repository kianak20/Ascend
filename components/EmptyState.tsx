"use client";

import type { ReactNode } from "react";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/Button";

export function EmptyState({
  title = "Let's build your first goal",
  body = "Create one small promise for today. Ascend will help you protect it.",
  action,
  icon
}: {
  title?: string;
  body?: string;
  action: () => void;
  icon?: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center shadow-soft dark:border-slate-700 dark:bg-slate-900">
      <div className="mx-auto grid size-12 place-items-center rounded-lg bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-limeglow">
        {icon ?? <PlusCircle size={22} />}
      </div>
      <h2 className="mt-4 text-lg font-black text-ink dark:text-white">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">{body}</p>
      <Button type="button" onClick={action} className="mt-5 w-full sm:w-auto" icon={<PlusCircle size={18} />}>
        Create Task
      </Button>
    </section>
  );
}
