import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { addUserToGroup, buildGroupView, currentUserGroup, generateGroupCode } from "@/lib/group-service";
import { readDb, writeDb } from "@/lib/server-db";
import { uid } from "@/lib/utils";

function originFromRequest(request: Request) {
  return new URL(request.url).origin;
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readDb();
  const group = currentUserGroup(db, session.userId);
  if (!group) return NextResponse.json({ group: null });

  const view = buildGroupView(db, group, session.userId, originFromRequest(request));
  if (!view) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  return NextResponse.json({ group: view });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name } = (await request.json()) as { name: string };
  if (!name?.trim()) return NextResponse.json({ error: "Group name is required" }, { status: 400 });

  const db = await readDb();
  const group = {
    id: uid("group"),
    name: name.trim(),
    code: generateGroupCode(name, db),
    ownerId: session.userId,
    createdAt: new Date().toISOString()
  };

  db.groups.push(group);
  addUserToGroup(db, session.userId, group.id, "owner");
  await writeDb(db);

  const view = buildGroupView(db, group, session.userId, originFromRequest(request));
  return NextResponse.json({ group: view, message: "Group created" });
}
