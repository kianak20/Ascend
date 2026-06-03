import { todayKey } from "@/lib/date";
import type { AppState, FeedPost, Goal, GoalDifficulty, GoalFrequency, UserProfile } from "@/lib/types";
import { uid } from "@/lib/utils";

const STORAGE_KEY = "ascend:v1";

const seedGoals: Goal[] = [
  {
    id: "goal_gym",
    title: "Gym or 30 min training",
    frequency: "daily",
    difficulty: "medium",
    streak: 4,
    bestStreak: 9,
    completions: [],
    misses: [],
    createdAt: new Date().toISOString()
  },
  {
    id: "goal_focus",
    title: "Deep work study block",
    frequency: "daily",
    difficulty: "hard",
    streak: 2,
    bestStreak: 7,
    completions: [],
    misses: [],
    createdAt: new Date().toISOString()
  }
];

export const defaultState: AppState = {
  user: null,
  goals: [],
  posts: [
    {
      id: "post_1",
      author: "Maya",
      text: "Day 12 complete. Kept the promise even after a messy afternoon.",
      createdAt: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
      likes: 18,
      comments: ["Locked in.", "That streak is serious."]
    },
    {
      id: "post_2",
      author: "Jules",
      text: "Finished the first money review of the week. Small win, real momentum.",
      createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      likes: 9,
      comments: []
    }
  ],
  partners: [],
  notificationsEnabled: true,
  lastCheckInSummaryDate: undefined
};

export const demoState: AppState = {
  ...defaultState,
  user: {
    id: "user_demo",
    name: "Kiana",
    email: "demo@ascend.app",
    goals: ["fitness", "study", "money"],
    schedulePreference: "Mornings for deep work, evenings for training",
    startTime: "07:30",
    targetGoalCount: 3,
    onboardingComplete: true,
    level: 3,
    xp: 420,
    darkMode: false
  },
  goals: seedGoals
};

export function loadState(): AppState {
  if (typeof window === "undefined") return defaultState;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultState;

  try {
    const parsed = JSON.parse(raw) as AppState;
    return {
      ...defaultState,
      ...parsed,
      user: parsed.user
        ? {
            ...parsed.user,
            startTime: parsed.user.startTime ?? "07:30",
            targetGoalCount: parsed.user.targetGoalCount ?? parsed.goals?.length ?? 3,
            onboardingComplete: parsed.user.onboardingComplete ?? true
          }
        : null
    } as AppState;
  } catch {
    return defaultState;
  }
}

export function saveState(state: AppState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  window.localStorage.removeItem(STORAGE_KEY);
}

export async function loadStateFromDatabase(): Promise<AppState | null> {
  try {
    const response = await fetchWithTimeout("/api/state", { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as AppState;
  } catch {
    return null;
  }
}

export async function syncStateToDatabase(state: AppState): Promise<void> {
  const response = await fetch("/api/state", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state)
  });
  if (!response.ok) throw new Error("save_failed");
}

export async function hasValidSession(): Promise<boolean> {
  try {
    const response = await fetchWithTimeout("/api/auth/me", { cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timeout);
  }
}

export function createProfile(
  name: string,
  email: string,
  goals: string[],
  schedulePreference: string,
  startTime = "07:30",
  targetGoalCount = 3,
  onboardingComplete = false
): UserProfile {
  return {
    id: uid("user"),
    name,
    email,
    goals,
    schedulePreference,
    startTime,
    targetGoalCount,
    onboardingComplete,
    level: 1,
    xp: 0,
    darkMode: false
  };
}

export function createGoal(title: string, frequency: GoalFrequency, difficulty: GoalDifficulty): Goal {
  return {
    id: uid("goal"),
    title,
    frequency,
    difficulty,
    streak: 0,
    bestStreak: 0,
    completions: [],
    misses: [],
    createdAt: new Date().toISOString()
  };
}

export function createPost(author: string, text: string): FeedPost {
  return {
    id: uid("post"),
    author,
    text,
    createdAt: new Date().toISOString(),
    likes: 0,
    comments: []
  };
}

export function goalCompletedToday(goal: Goal) {
  return goal.completions.includes(todayKey());
}

export function goalMissedToday(goal: Goal) {
  return goal.misses.includes(todayKey());
}

export function xpForDifficulty(difficulty: GoalDifficulty) {
  return difficulty === "hard" ? 45 : difficulty === "medium" ? 30 : 18;
}

const starterTaskMap: Record<string, string[]> = {
  fitness: ["Move for 20 minutes", "Drink water before lunch", "Stretch for 5 minutes"],
  studying: ["Complete one focused study block", "Review notes for 15 minutes", "Make a short quiz for yourself"],
  study: ["Complete one focused study block", "Review notes for 15 minutes", "Make a short quiz for yourself"],
  productivity: ["Plan top 3 priorities", "Finish one deep work sprint", "Clear one small admin task"],
  money: ["Review spending for 10 minutes", "Move money toward savings", "Log one financial win"],
  "self-care": ["Take a screen-free reset", "Prepare tomorrow's basics", "Do a 5-minute breathing break"]
};

export function generateStarterGoals(mainGoals: string[], targetGoalCount: number): Goal[] {
  const titles = mainGoals.flatMap((goal) => starterTaskMap[goal] ?? [`Make progress on ${goal}`]);
  return titles.slice(0, Math.max(2, Math.min(3, targetGoalCount))).map((title, index) =>
    createGoal(title, "daily", index === 0 ? "easy" : "medium")
  );
}
