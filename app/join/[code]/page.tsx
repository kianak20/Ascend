"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";
import { hasValidSession } from "@/lib/store";

export default function JoinGroupPage() {
  const router = useRouter();
  const params = useParams<{ code: string }>();
  const code = decodeURIComponent(params.code ?? "").toUpperCase();
  const [error, setError] = useState("");

  useEffect(() => {
    async function join() {
      if (!(await hasValidSession())) {
        window.localStorage.setItem("ascend:pendingGroupCode", code);
        router.push("/signup");
        return;
      }

      const response = await fetch("/api/groups/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
      });

      if (!response.ok) {
        setError("Invalid or expired invite link");
        return;
      }

      window.localStorage.removeItem("ascend:pendingGroupCode");
      router.push("/dashboard");
    }

    join();
  }, [code, router]);

  return (
    <main className="grid min-h-screen place-items-center bg-mist px-4 text-center text-ink dark:bg-slate-950 dark:text-white">
      <section className="w-full max-w-md rounded-lg bg-white p-6 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
        <div className="mx-auto grid size-12 place-items-center rounded-lg bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-limeglow">
          <Users size={22} />
        </div>
        <h1 className="mt-4 text-2xl font-black">Joining group</h1>
        {error ? (
          <>
            <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm font-bold text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">{error}</p>
            <Button type="button" onClick={() => router.push("/dashboard")} className="mt-5 w-full">
              Back to dashboard
            </Button>
          </>
        ) : (
          <div className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
            <Spinner />
            Checking invite {code}
          </div>
        )}
      </section>
    </main>
  );
}
