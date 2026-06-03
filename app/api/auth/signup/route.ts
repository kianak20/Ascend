import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { track } from "@/lib/analytics";
import { createProfile, defaultState } from "@/lib/store";
import { createToken, publicUser, setSessionCookie, validateEmail, validatePassword } from "@/lib/auth";
import { addUserToGroup } from "@/lib/group-service";
import { readDb, writeDb } from "@/lib/server-db";
import { uid } from "@/lib/utils";

export async function POST(request: Request) {
  const { name, email, password, confirmPassword } = (await request.json()) as {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  };

  const normalizedEmail = email?.trim().toLowerCase();
  if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  if (!validateEmail(normalizedEmail)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  if (!validatePassword(password)) return NextResponse.json({ error: "Password must be at least 8 characters and include a number" }, { status: 400 });
  if (password !== confirmPassword) return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });

  const db = await readDb();
  if (db.users.some((user) => user.email === normalizedEmail)) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const id = uid("user");
  const verificationToken = createToken();
  const user = {
    id,
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    isVerified: false,
    createdAt: new Date().toISOString(),
    verificationToken
  };

  db.users.push(user);
  db.states[id] = {
    ...defaultState,
    user: createProfile(user.name, user.email, [], "Mornings for focused work, evenings for life admin")
  };
  if (db.states[id].user) db.states[id].user.id = id;

  const pendingInvite = db.groupInvites.find((invite) => invite.email === normalizedEmail && invite.status === "pending");
  if (pendingInvite) {
    addUserToGroup(db, id, pendingInvite.groupId, "member");
    pendingInvite.status = "accepted";
  }

  await writeDb(db);
  await setSessionCookie(id, true, publicUser(user));

  console.log(`Ascend verification link: http://localhost:3000/api/auth/verify?token=${verificationToken}`);
  track("user_signup", { userId: id, email: normalizedEmail });

  return NextResponse.json({ ok: true, message: "Account created successfully" });
}
