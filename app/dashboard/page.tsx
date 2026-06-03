"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  Flame,
  Heart,
  MessageCircle,
  Moon,
  Plus,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  TriangleAlert,
  Users
} from "lucide-react";
import { AssistantPanel } from "@/components/AssistantPanel";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/Button";
import { DailyCheckIn } from "@/components/DailyCheckIn";
import { EmptyState } from "@/components/EmptyState";
import { GroupPanel } from "@/components/GroupPanel";
import { GoalCard } from "@/components/GoalCard";
import { Spinner } from "@/components/Spinner";
import { StatCard } from "@/components/StatCard";
import { track } from "@/lib/analytics";
import { prettyTime, todayKey } from "@/lib/date";
import {
  createGoal,
  createPost,
  defaultState,
  goalCompletedToday,
  goalMissedToday,
  loadState,
  loadStateFromDatabase,
  saveState,
  hasValidSession,
  syncStateToDatabase,
  xpForDifficulty
} from "@/lib/store";
import type { AccountabilityTarget, AppState, FeedPost, Goal, GoalDifficulty, GoalFrequency, GroupView, NotificationView } from "@/lib/types";

type Suggestion = {
  title: string;
  body: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [active, setActive] = useState("today");
  const [goalTitle, setGoalTitle] = useState("");
  const [frequency, setFrequency] = useState<GoalFrequency>("daily");
  const [difficulty, setDifficulty] = useState<GoalDifficulty>("medium");
  const [postText, setPostText] = useState("");
  const [likePending, setLikePending] = useState<Record<string, boolean>>({});
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [plan, setPlan] = useState("");
  const [planLoading, setPlanLoading] = useState(false);
  const [poweredByOpenAI, setPoweredByOpenAI] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [notifications, setNotifications] = useState<NotificationView[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [accountabilityTarget, setAccountabilityTarget] = useState<AccountabilityTarget | null>(null);
  const [groupView, setGroupView] = useState<GroupView | null>(null);
  const [checkInSending, setCheckInSending] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function hydrate() {
      try {
        if (!(await hasValidSession())) {
          router.replace("/login");
          return;
        }
        const local = loadState();
        let loaded = local;

        const remote = await loadStateFromDatabase();
        if (remote?.user) loaded = remote;

        if (!loaded.user) {
          router.replace("/login");
          return;
        }

        if (!loaded.user.onboardingComplete) {
          router.replace("/onboarding");
          return;
        }

        setState(loaded);
        setHydrated(true);
        document.documentElement.classList.toggle("dark", loaded.user.darkMode);
      } catch {
        router.replace("/login");
      }
    }

    hydrate();
  }, [router]);

  useEffect(() => {
    if (!hydrated || !state.user) return;
    saveState(state);
    document.documentElement.classList.toggle("dark", state.user.darkMode);
    syncStateToDatabase(state).catch(() => setError("Task failed to save. Your device copy is still safe."));
  }, [hydrated, state]);

  useEffect(() => {
    if (!hydrated) return;

    async function loadSuggestions() {
      const response = await fetch("/api/ai/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goals: state.goals,
          schedulePreference: state.user?.schedulePreference,
          startTime: state.user?.startTime
        })
      });
      const data = (await response.json()) as { suggestions: Suggestion[] };
      setSuggestions(data.suggestions);
    }

    loadSuggestions().catch(() => {
      setSuggestions([{ title: "Start small", body: "Choose one task and finish the first visible action before anything else." }]);
    });
  }, [hydrated, state.goals, state.user?.schedulePreference, state.user?.startTime]);

  useEffect(() => {
    if (!hydrated) return;

    async function loadFeed() {
      const response = await fetch("/api/feed", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { posts: FeedPost[] };
      setState((current) => ({ ...current, posts: data.posts }));
    }

    loadFeed();
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    loadNotifications();
    loadGroupSummary();
    loadAccountabilityTarget();
  }, [hydrated]);

  const completedToday = state.goals.filter(goalCompletedToday).length;
  const missedToday = state.goals.filter(goalMissedToday).length;
  const totalStreak = state.goals.reduce((sum, goal) => sum + goal.streak, 0);
  const checkInPercent = state.goals.length ? Math.round((completedToday / state.goals.length) * 100) : 0;
  const xpToNext = 600;
  const xpProgress = Math.min(100, ((state.user?.xp ?? 0) / xpToNext) * 100);
  const urgentGoal = state.goals.find((goal) => !goalCompletedToday(goal) && !goalMissedToday(goal) && goal.streak >= 2);
  const partnerCount = groupView ? Math.max(0, groupView.members.length - 1) : 0;
  const visibleAccountabilityAlert = accountabilityTarget
    ? {
        name: accountabilityTarget.name,
        focus: accountabilityTarget.focus,
        status: accountabilityTarget.status
      }
      : null;

  function patchState(next: AppState) {
    setError("");
    setState(next);
  }

  function completeGoal(goal: Goal) {
    const today = todayKey();
    if (goalCompletedToday(goal)) return;

    const xp = xpForDifficulty(goal.difficulty);
    track("task_completion", { goalId: goal.id, title: goal.title });
    patchState({
      ...state,
      user: state.user
        ? {
            ...state.user,
            xp: state.user.xp + xp,
            level: Math.max(state.user.level, Math.floor((state.user.xp + xp) / xpToNext) + 1)
          }
        : state.user,
      goals: state.goals.map((item) =>
        item.id === goal.id
          ? {
              ...item,
              streak: item.streak + 1,
              bestStreak: Math.max(item.bestStreak, item.streak + 1),
              completions: [...new Set([...item.completions, today])],
              misses: item.misses.filter((date) => date !== today)
            }
          : item
      )
    });
  }

  function failGoal(goal: Goal) {
    const today = todayKey();
    patchState({
      ...state,
      goals: state.goals.map((item) =>
        item.id === goal.id
          ? {
              ...item,
              streak: 0,
              misses: [...new Set([...item.misses, today])],
              completions: item.completions.filter((date) => date !== today)
            }
          : item
      )
    });
  }

  function resetGoal(goal: Goal) {
    const today = todayKey();
    patchState({
      ...state,
      goals: state.goals.map((item) =>
        item.id === goal.id
          ? {
              ...item,
              completions: item.completions.filter((date) => date !== today),
              misses: item.misses.filter((date) => date !== today)
            }
          : item
      )
    });
  }

  async function addGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!goalTitle.trim()) {
      setError("Add a task name before saving.");
      return;
    }

    setSaving(true);
    const nextState = { ...state, goals: [createGoal(goalTitle.trim(), frequency, difficulty), ...state.goals] };
    patchState(nextState);
    track("task_creation", { title: goalTitle.trim(), difficulty });
    setGoalTitle("");
    try {
      await syncStateToDatabase(nextState);
    } catch {
      setError("Task failed to save. Try again in a moment.");
    }
    setSaving(false);
  }

  async function addPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!postText.trim() || !state.user) return;
    const nextState = { ...state, posts: [createPost(state.user.name, postText.trim()), ...state.posts] };
    patchState(nextState);
    setPostText("");
    try {
      await syncStateToDatabase(nextState);
    } catch {
      setError("Post failed to save. Try again.");
    }
  }

  async function toggleLike(post: FeedPost) {
    if (likePending[post.id]) return;

    const wasLiked = Boolean(post.likedByCurrentUser);
    const optimisticLikes = Math.max(0, post.likes + (wasLiked ? -1 : 1));
    const previousPosts = state.posts;

    setLikePending((current) => ({ ...current, [post.id]: true }));
    patchState({
      ...state,
      posts: state.posts.map((item) =>
        item.id === post.id ? { ...item, likedByCurrentUser: !wasLiked, likes: optimisticLikes } : item
      )
    });

    try {
      const response = await fetch(`/api/feed/${post.id}/like`, { method: "POST" });
      if (!response.ok) throw new Error("like_failed");
      const data = (await response.json()) as { postId: string; liked: boolean; likes: number };
      setState((current) => ({
        ...current,
        posts: current.posts.map((item) =>
          item.id === data.postId ? { ...item, likedByCurrentUser: data.liked, likes: data.likes } : item
        )
      }));
    } catch {
      setError("Like failed to save. Try again.");
      setState((current) => ({ ...current, posts: previousPosts }));
    } finally {
      setLikePending((current) => ({ ...current, [post.id]: false }));
    }
  }

  async function planMyDay() {
    setPlanLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ai/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "plan",
          goals: state.goals,
          schedulePreference: state.user?.schedulePreference,
          startTime: state.user?.startTime
        })
      });

      if (!response.ok) throw new Error("plan_failed");
      const data = (await response.json()) as { suggestions: Suggestion[]; poweredByOpenAI?: boolean };
      setPlan(data.suggestions[0]?.body ?? "Start with your most important task, then check in when finished.");
      setPoweredByOpenAI(Boolean(data.poweredByOpenAI));
    } catch {
      setError("AI plan failed to load. Try again in a moment.");
    }
    setPlanLoading(false);
  }

  function toggleDarkMode() {
    if (!state.user) return;
    patchState({ ...state, user: { ...state.user, darkMode: !state.user.darkMode } });
  }

  function toggleNotifications() {
    const nextEnabled = !state.notificationsEnabled;
    patchState({ ...state, notificationsEnabled: nextEnabled });
    setNotice(nextEnabled ? "Notifications enabled" : "Notifications muted");
    setTimeout(() => setNotice(""), 1800);
  }

  async function loadNotifications() {
    const response = await fetch("/api/notifications", { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as { notifications: NotificationView[]; unreadCount: number };
    setNotifications(data.notifications);
    setUnreadCount(data.unreadCount);
  }

  async function loadAccountabilityTarget() {
    const response = await fetch("/api/accountability/alert", { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as { target: AccountabilityTarget | null };
    setAccountabilityTarget(data.target);
  }

  async function loadGroupSummary() {
    const response = await fetch("/api/groups", { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as { group: GroupView | null };
    setGroupView(data.group);
  }

  const handleGroupChange = useCallback((group: GroupView | null) => {
    setGroupView(group);
    fetch("/api/accountability/alert", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { target: AccountabilityTarget | null } | null) => {
        if (data) setAccountabilityTarget(data.target);
      })
      .catch(() => {});
  }, []);

  async function markNotificationsRead() {
    setNotificationsOpen((open) => !open);
    if (unreadCount === 0) return;

    const previous = notifications;
    setUnreadCount(0);
    setNotifications((current) => current.map((notification) => ({ ...notification, isRead: true })));
    const response = await fetch("/api/notifications", { method: "PATCH" });
    if (!response.ok) {
      setNotifications(previous);
      setUnreadCount(previous.filter((notification) => !notification.isRead).length);
    }
  }

  async function sendAccountabilityCheckIn() {
    if (!accountabilityTarget) {
      setError("Create or join a group with active members before sending check-ins.");
      return;
    }

    setCheckInSending(true);
    setError("");
    setNotice("Sending check-in...");
    try {
      const response = await fetch("/api/accountability/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: accountabilityTarget.userId,
          focus: accountabilityTarget.focus
        })
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(data.error ?? "Check-in failed");
      setNotice(data.message ?? "Check-in sent");
      setTimeout(() => setNotice(""), 2200);
      await loadNotifications();
    } catch (err) {
      setNotice("");
      setError(err instanceof Error ? err.message : "Check-in failed. Try again.");
    } finally {
      setCheckInSending(false);
    }
  }

  if (!hydrated) {
    return (
      <main className="grid min-h-screen place-items-center bg-mist text-ink dark:bg-slate-950 dark:text-white">
        <div className="flex items-center gap-3 rounded-lg bg-white px-4 py-3 font-bold shadow-soft dark:bg-slate-900">
          <Spinner />
          Loading Ascend...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-mist pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-ink transition-colors dark:bg-slate-950 dark:text-white md:pb-0">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-mist/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 xl:px-2 2xl:max-w-[88rem]">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-ink text-base font-black text-white dark:bg-limeglow dark:text-slate-950">A</div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-coral">Ascend</p>
              <h1 className="truncate text-xl font-black">Today, {state.user?.name ?? "Ascender"}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={markNotificationsRead}
                className={`relative grid size-11 place-items-center rounded-lg shadow-sm ring-1 transition hover:-translate-y-0.5 ${
                  notificationsOpen
                    ? "bg-ink text-white ring-ink dark:bg-limeglow dark:text-slate-950 dark:ring-limeglow"
                    : "bg-white text-slate-700 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800"
                }`}
                aria-label="Open notifications"
                aria-expanded={notificationsOpen}
                title="Notifications"
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-coral px-1.5 text-[11px] font-black text-white ring-2 ring-white dark:ring-slate-950">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <section className="absolute right-0 top-14 z-40 w-[min(22rem,calc(100vw-1.5rem))] rounded-lg bg-white p-3 text-ink shadow-soft ring-1 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-800">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-black">Notifications</h2>
                    <button type="button" onClick={toggleNotifications} className="rounded-lg px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
                      {state.notificationsEnabled ? "Mute" : "Enable"}
                    </button>
                  </div>
                  <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">No notifications yet.</p>
                    ) : (
                      notifications.map((notification) => (
                        <article key={notification.id} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
                          <p className="text-sm font-bold">{notification.senderName}</p>
                          <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-300">{notification.message}</p>
                          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{prettyTime(notification.createdAt)}</p>
                        </article>
                      ))
                    )}
                  </div>
                </section>
              )}
            </div>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="grid size-11 place-items-center rounded-lg bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800"
              aria-label="Toggle dark mode"
              title="Toggle dark mode"
            >
              {state.user?.darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button
              type="button"
              onClick={() => router.push("/settings")}
              className="hidden size-11 place-items-center rounded-lg bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800 sm:grid"
              aria-label="Open settings"
              title="Open settings"
            >
              <Settings size={19} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl gap-5 px-3 py-4 sm:px-4 sm:py-5 md:grid-cols-[220px_minmax(0,1fr)] lg:px-6 xl:grid-cols-[250px_minmax(0,1fr)] 2xl:max-w-[88rem]">
        <aside className="hidden md:block">
          <nav className="sticky top-24 space-y-2">
            {["today", "goals", "assistant", "feed", "profile"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setActive(item)}
                className={`w-full rounded-lg px-4 py-3 text-left text-sm font-bold capitalize transition hover:-translate-y-0.5 ${
                  active === item ? "bg-ink text-white dark:bg-limeglow dark:text-slate-950" : "hover:bg-white dark:hover:bg-slate-900"
                }`}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              onClick={() => router.push("/settings")}
              className="w-full rounded-lg px-4 py-3 text-left text-sm font-bold capitalize transition hover:-translate-y-0.5 hover:bg-white dark:hover:bg-slate-900"
            >
              settings
            </button>
          </nav>
        </aside>

        <section className="min-w-0 animate-rise">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/20">
              <TriangleAlert size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}
          {notice && (
            <div className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/20">
              {notice}
            </div>
          )}

          {active === "today" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Done today" value={`${completedToday}/${state.goals.length}`} detail={`${checkInPercent}% complete`} icon={<CheckCircle2 size={20} />} />
                <StatCard label="Total streak" value={totalStreak} detail="Across active goals" icon={<Flame size={20} />} />
                <StatCard label="Level" value={state.user?.level ?? 1} detail={`${state.user?.xp ?? 0} XP earned`} icon={<Trophy size={20} />} />
                <StatCard label="Partners" value={partnerCount} detail={partnerCount > 0 ? "Small group active" : "Create or join a group"} icon={<Users size={20} />} />
              </div>

              {urgentGoal && (
                <section className="rounded-lg bg-amber-50 p-4 ring-1 ring-amber-100 dark:bg-amber-500/10 dark:ring-amber-500/20">
                  <div className="flex items-start gap-3">
                    <TriangleAlert className="mt-0.5 text-amber-600 dark:text-amber-300" size={21} />
                    <p className="text-sm font-black text-amber-900 dark:text-amber-100">
                      You are about to lose your {urgentGoal.streak}-day streak.
                    </p>
                  </div>
                </section>
              )}

              {visibleAccountabilityAlert && (
                <section className="rounded-lg bg-rose-50 p-4 ring-1 ring-rose-100 dark:bg-rose-500/10 dark:ring-rose-500/20">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="mt-0.5 shrink-0 text-rose-500" size={21} />
                      <div>
                        <h2 className="font-bold text-rose-950 dark:text-rose-100">Accountability alert</h2>
                        <p className="mt-1 text-sm leading-6 text-rose-800 dark:text-rose-200">
                          {visibleAccountabilityAlert.name} is {visibleAccountabilityAlert.status} on {visibleAccountabilityAlert.focus}. Your group believes in small progress today.
                        </p>
                      </div>
                    </div>
                    <Button type="button" onClick={sendAccountabilityCheckIn} disabled={checkInSending} className="w-full shrink-0 sm:w-auto" icon={checkInSending ? <Spinner /> : <MessageCircle size={17} />}>
                      {checkInSending ? "Sending..." : "Send Check-In"}
                    </Button>
                  </div>
                </section>
              )}

              {state.goals.length === 0 ? (
                <EmptyState action={() => setActive("goals")} />
              ) : (
                <DailyCheckIn goals={state.goals} onComplete={completeGoal} onFail={failGoal} onReset={resetGoal} onCreateTask={() => setActive("goals")} />
              )}

              <AssistantPanel plan={plan} loading={planLoading} poweredByOpenAI={poweredByOpenAI} onPlanMyDay={planMyDay} />

              <GroupPanel onGroupChange={handleGroupChange} />
            </div>
          )}

          {active === "goals" && (
            <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
              <form onSubmit={addGoal} className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
                <h2 className="text-lg font-black">Create task</h2>
                <input
                  value={goalTitle}
                  onChange={(event) => setGoalTitle(event.target.value)}
                  className="mt-4 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none transition focus:border-ink dark:border-slate-700 dark:bg-slate-950"
                  placeholder="Study 2 hours"
                />
                <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                  <select value={frequency} onChange={(event) => setFrequency(event.target.value as GoalFrequency)} className="h-12 rounded-lg border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-950">
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                  <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as GoalDifficulty)} className="h-12 rounded-lg border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-950">
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <Button type="submit" disabled={saving} className="mt-4 w-full" icon={saving ? <Spinner /> : <Plus size={17} />}>
                  {saving ? "Saving..." : "Add task"}
                </Button>
              </form>
              <div className="grid gap-3">
                {state.goals.length === 0 ? (
                  <EmptyState action={() => document.querySelector<HTMLInputElement>("input[placeholder='Study 2 hours']")?.focus()} />
                ) : (
                  state.goals.map((goal) => <GoalCard key={goal.id} goal={goal} onComplete={completeGoal} onFail={failGoal} onReset={resetGoal} />)
                )}
              </div>
            </div>
          )}

          {active === "assistant" && (
            <div className="space-y-4">
              <AssistantPanel plan={plan} loading={planLoading} poweredByOpenAI={poweredByOpenAI} onPlanMyDay={planMyDay} />
              {suggestions.map((suggestion, index) => (
                <article key={`${suggestion.title}-${index}`} className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
                  <div className="flex items-center gap-2">
                    <Sparkles size={18} className="text-coral" />
                    <h3 className="font-bold">{suggestion.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{suggestion.body}</p>
                </article>
              ))}
            </div>
          )}

          {active === "feed" && (
            <div className="space-y-4">
              <form onSubmit={addPost} className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
                <textarea
                  value={postText}
                  onChange={(event) => setPostText(event.target.value)}
                  className="min-h-24 w-full resize-none rounded-lg border border-slate-200 bg-white p-3 outline-none transition focus:border-ink dark:border-slate-700 dark:bg-slate-950"
                  placeholder="Share proof, progress, or a lesson from today."
                />
                <Button type="submit" className="mt-3 w-full" icon={<Send size={17} />}>
                  Post update
                </Button>
              </form>
              {state.posts.map((post) => (
                <article key={post.id} className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 transition hover:-translate-y-0.5 dark:bg-slate-900 dark:ring-slate-800">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold">{post.author}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{prettyTime(post.createdAt)}</p>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(likePending[post.id])}
                      onClick={() => toggleLike(post)}
                      aria-pressed={Boolean(post.likedByCurrentUser)}
                      aria-label={post.likedByCurrentUser ? "Unlike post" : "Like post"}
                      className={`flex min-h-11 min-w-16 items-center justify-center gap-1 rounded-lg px-3 py-2 text-sm font-bold transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-70 dark:hover:bg-rose-500/10 ${
                        post.likedByCurrentUser ? "text-rose-500" : "text-coral"
                      }`}
                    >
                      <Heart size={17} fill={post.likedByCurrentUser ? "currentColor" : "none"} strokeWidth={post.likedByCurrentUser ? 0 : 2} />
                      {post.likes}
                    </button>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-200">{post.text}</p>
                  {post.comments.length > 0 && <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{post.comments.length} comments</p>}
                </article>
              ))}
            </div>
          )}

          {active === "profile" && (
            <div className="space-y-4">
              <section className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
                <h2 className="text-lg font-black">Profile</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{state.user?.email}</p>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-aqua transition-all" style={{ width: `${xpProgress}%` }} />
                </div>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{Math.round(xpProgress)}% to next level</p>
                <div className="mt-4 grid gap-2 min-[420px]:grid-cols-2">
                  <Button type="button" variant="secondary" onClick={() => router.push("/settings")}>
                    Settings
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => router.push("/onboarding")}>
                    Re-run onboarding
                  </Button>
                </div>
              </section>
              <GroupPanel onGroupChange={handleGroupChange} />
              <section className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
                <h2 className="text-lg font-black">Accountability group</h2>
                <div className="mt-3 space-y-3">
                  {!groupView || groupView.members.length <= 1 ? (
                    <p className="rounded-lg bg-slate-50 p-3 text-sm font-semibold text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                      Invite someone to your group to unlock partner accountability.
                    </p>
                  ) : (
                    groupView.members
                      .filter((member) => member.id !== state.user?.id)
                      .map((partner) => (
                        <div key={partner.id} className="flex flex-col gap-3 rounded-lg bg-slate-50 p-3 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between dark:bg-slate-950">
                          <div>
                            <p className="font-bold">{partner.name}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{partner.streak} day streak</p>
                          </div>
                          <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold capitalize text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800">
                            {partner.dailyStatus}
                          </span>
                        </div>
                      ))
                  )}
                </div>
              </section>
            </div>
          )}
        </section>
      </div>

      <BottomNav active={active} onChange={setActive} />
    </main>
  );
}
