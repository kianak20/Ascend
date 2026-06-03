import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  detail,
  icon,
  className
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("min-w-0 rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 break-words text-2xl font-bold text-ink dark:text-white">{value}</p>
        </div>
        <div className="grid size-10 place-items-center rounded-lg bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-limeglow">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{detail}</p>
    </section>
  );
}
