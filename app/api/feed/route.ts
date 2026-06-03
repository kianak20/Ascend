import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { allPostsForUser } from "@/lib/feed-service";
import { readDb } from "@/lib/server-db";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readDb();
  return NextResponse.json({ posts: allPostsForUser(db, session.userId) });
}
