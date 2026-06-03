import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-mist px-4 text-center text-ink dark:bg-slate-950 dark:text-white">
      <div className="max-w-md">
        <div className="mx-auto grid size-14 place-items-center rounded-lg bg-ink text-2xl font-black text-white dark:bg-limeglow dark:text-slate-950">A</div>
        <h1 className="mt-5 text-3xl font-black">This page wandered off.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">No stress. Your goals are still waiting where you left them.</p>
        <Link href="/" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-ink px-5 text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 dark:bg-limeglow dark:text-slate-950">
          Go home
        </Link>
      </div>
    </main>
  );
}
