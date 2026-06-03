import { NextResponse } from "next/server";
import { getSession, publicUser } from "@/lib/auth";
import { readDb } from "@/lib/server-db";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDb();
  const user = db.users.find((item) => item.id === session.userId);
  if (!user) {
    if (session.user) return NextResponse.json({ user: session.user });
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user: publicUser(user) });
}
