"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: ReactNode;
};

export function Button({ className, variant = "primary", icon, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-lg px-4 text-center text-sm font-semibold leading-tight transition duration-200 hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0",
        variant === "primary" && "bg-ink text-white shadow-soft hover:bg-slate-800 dark:bg-limeglow dark:text-slate-950",
        variant === "secondary" && "bg-white text-ink ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-white dark:ring-slate-700",
        variant === "ghost" && "bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
        variant === "danger" && "bg-rose-500 text-white hover:bg-rose-600",
        className
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
