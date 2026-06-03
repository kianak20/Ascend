import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { validatePassword } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/server-db";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const db = await readDb();
  const user = db.users.find((item) => item.resetToken === token);

  if (!user || !user.resetTokenExpiresAt) return NextResponse.json({ error: "Reset link is invalid or expired" }, { status: 400 });
  if (new Date(user.resetTokenExpiresAt).getTime() <= Date.now()) {
    user.resetToken = undefined;
    user.resetTokenExpiresAt = undefined;
    await writeDb(db);
    return NextResponse.json({ error: "Reset link is invalid or expired" }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  const { token, password, confirmPassword } = (await request.json()) as {
    token: string;
    password: string;
    confirmPassword: string;
  };

  if (!validatePassword(password)) return NextResponse.json({ error: "Password must be at least 8 characters and include a number" }, { status: 400 });
  if (password !== confirmPassword) return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });

  const db = await readDb();
  const user = db.users.find((item) => item.resetToken === token);
  if (!user || !user.resetTokenExpiresAt) return NextResponse.json({ error: "Reset link is invalid or expired" }, { status: 400 });
  if (new Date(user.resetTokenExpiresAt).getTime() <= Date.now()) {
    user.resetToken = undefined;
    user.resetTokenExpiresAt = undefined;
    await writeDb(db);
    return NextResponse.json({ error: "Reset link is invalid or expired" }, { status: 400 });
  }

  user.password = await bcrypt.hash(password, 12);
  user.resetToken = undefined;
  user.resetTokenExpiresAt = undefined;
  await writeDb(db);

  return NextResponse.json({ ok: true, message: "Password updated successfully" });
}
