import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { track } from "@/lib/analytics";
import { publicUser, setSessionCookie, validateEmail } from "@/lib/auth";
import { readDb } from "@/lib/server-db";

const attempts = new Map<string, { count: number; resetAt: number }>();

function tooManyAttempts(key: string) {
  const now = Date.now();
  const record = attempts.get(key);
  if (!record || record.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  record.count += 1;
  return record.count > 5;
}

export async function POST(request: Request) {
  const { email, password, remember } = (await request.json()) as { email: string; password: string; remember: boolean };
  const normalizedEmail = email?.trim().toLowerCase();
  const key = normalizedEmail || "unknown";

  if (tooManyAttempts(key)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  if (!validateEmail(normalizedEmail) || !password) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const db = await readDb();
  const user = db.users.find((item) => item.email === normalizedEmail);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  await setSessionCookie(user.id, remember, publicUser(user));
  track("user_login", { userId: user.id, email: user.email, remember: Boolean(remember) });
  return NextResponse.json({ ok: true });
}
