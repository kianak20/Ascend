import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { getSession, validatePassword } from "@/lib/auth";
import { readDb, stateForUser, writeDb } from "@/lib/server-db";

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, currentPassword, newPassword, confirmPassword } = (await request.json()) as {
    name?: string;
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  };

  const db = await readDb();
  const user = db.users.find((item) => item.id === session.userId);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (name?.trim()) {
    user.name = name.trim();
    const appState = stateForUser(db, user.id);
    if (appState.user) appState.user.name = user.name;
    db.states[user.id] = appState;
  }

  if (newPassword) {
    if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }
    if (!validatePassword(newPassword)) {
      return NextResponse.json({ error: "Password must be at least 8 characters and include a number" }, { status: 400 });
    }
    if (newPassword !== confirmPassword) return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });
    user.password = await bcrypt.hash(newPassword, 12);
  }

  await writeDb(db);
  return NextResponse.json({ ok: true, message: "Profile updated" });
}
