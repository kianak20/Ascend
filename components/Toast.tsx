"use client";

import { CheckCircle2, TriangleAlert } from "lucide-react";

export function Toast({ message, type = "success" }: { message: string; type?: "success" | "error" }) {
  if (!message) return null;
  const Icon = type === "success" ? CheckCircle2 : TriangleAlert;
  return (
    <div
      className={`fixed left-4 right-4 top-4 z-50 mx-auto flex max-w-md items-start gap-2 rounded-lg p-3 text-sm font-semibold shadow-soft ring-1 ${
        type === "success"
          ? "bg-emerald-50 text-emerald-800 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/20"
          : "bg-rose-50 text-rose-800 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/20"
      }`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      {message}
    </div>
  );
}
