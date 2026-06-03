import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findAccountabilityTarget } from "@/lib/notification-service";
import { readDb } from "@/lib/server-db";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readDb();
  return NextResponse.json({ target: findAccountabilityTarget(db, session.userId) });
}
