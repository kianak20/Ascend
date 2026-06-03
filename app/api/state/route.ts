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
  return NextResponse.json(stateForUser(db, session.userId));
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const state = (await request.json()) as AppState;
    const db = await readDb();
    const user = db.users.find((item) => item.id === session.userId);
    const previous = stateForUser(db, session.userId);
    db.states[session.userId] = {
      ...state,
      user: state.user
        ? {
            ...state.user,
            id: session.userId,
            name: user?.name ?? previous.user?.name ?? state.user.name,
            email: user?.email ?? previous.user?.email ?? state.user.email
          }
        : previous.user
    };
    await writeDb(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Task failed to save" }, { status: 500 });
  }
}
