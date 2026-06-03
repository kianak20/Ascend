import { NextResponse } from "next/server";
import { track } from "@/lib/analytics";
import { getSession } from "@/lib/auth";
import { readDb, stateForUser, writeDb } from "@/lib/server-db";
import type { AppState } from "@/lib/types";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDb();
  track("active_user", { userId: session.userId });
  return NextResponse.json(stateWithSessionUser(stateForUser(db, session.userId), session));
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const state = (await request.json()) as AppState;
    const db = await readDb();
    const user = db.users.find((item) => item.id === session.userId);
    const previous = stateForUser(db, session.userId);
    const sessionUser = session.user;
    db.states[session.userId] = {
      ...state,
      user: state.user
        ? {
            ...state.user,
            id: session.userId,
            name: user?.name ?? sessionUser?.name ?? previous.user?.name ?? state.user.name,
            email: user?.email ?? sessionUser?.email ?? previous.user?.email ?? state.user.email
          }
        : stateWithSessionUser(previous, session).user
    };
    await writeDb(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Task failed to save" }, { status: 500 });
  }
}

function stateWithSessionUser(state: AppState, session: NonNullable<Awaited<ReturnType<typeof getSession>>>): AppState {
  if (state.user || !session.user) return state;

  return {
    ...state,
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      goals: [],
      schedulePreference: "Mornings for focused work, evenings for life admin",
      startTime: "07:30",
      targetGoalCount: 3,
      onboardingComplete: false,
      level: 1,
      xp: 0,
      darkMode: false
    }
  };
}
