import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Target } from "lucide-react";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-mist text-ink dark:bg-slate-950 dark:text-white">
      <section className="flex flex-1 items-center px-4 py-10 sm:py-12">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-lg bg-ink text-xl font-black text-white dark:bg-limeglow dark:text-slate-950">A</div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">Ascend</p>
            </div>
            <h1 className="mt-6 max-w-2xl text-4xl font-black tracking-normal text-ink dark:text-white sm:text-5xl">AI accountability for disciplined days.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300">
              Build goals, protect streaks, check in daily, and use a simple AI coach to plan the next best action.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-ink px-5 text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 dark:bg-limeglow dark:text-slate-950">
                Start free <ArrowRight size={18} />
              </Link>
              <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-white px-5 text-sm font-bold text-ink ring-1 ring-slate-200 transition hover:-translate-y-0.5 dark:bg-slate-900 dark:text-white dark:ring-slate-800">
                Log in
              </Link>
            </div>
          </div>
          <div className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
            {[
              { icon: Target, title: "Goal tracking", body: "Daily tasks, misses, streaks, and XP." },
              { icon: ShieldCheck, title: "Accountability", body: "Partner pressure and urgency alerts." },
              { icon: Sparkles, title: "AI planning", body: "A lightweight daily schedule when you need direction." }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex gap-3 border-b border-slate-100 py-4 last:border-0 dark:border-slate-800">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-slate-100 dark:bg-slate-800">
                    <Icon size={19} />
                  </div>
                  <div>
                    <h2 className="font-black">{item.title}</h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
