"use client";

import { Bot, Home, PlusCircle, Radio, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { id: "today", label: "Today", icon: Home },
  { id: "goals", label: "Goals", icon: PlusCircle },
  { id: "assistant", label: "AI", icon: Bot },
  { id: "feed", label: "Feed", icon: Radio },
  { id: "profile", label: "Profile", icon: User }
];

export function BottomNav({ active, onChange }: { active: string; onChange: (id: string) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:px-3 md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-semibold transition sm:text-xs",
                active === item.id
                  ? "bg-slate-900 text-white dark:bg-limeglow dark:text-slate-950"
                  : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              )}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
