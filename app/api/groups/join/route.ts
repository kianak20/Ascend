import { NextResponse } from "next/server";
import { track } from "@/lib/analytics";
import { getSession } from "@/lib/auth";
import { addUserToGroup, buildGroupView, normalizeGroupCode } from "@/lib/group-service";
import { readDb, writeDb } from "@/lib/server-db";

function originFromRequest(request: Request) {
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { code } = (await request.json()) as { code: string };
  const normalizedCode = normalizeGroupCode(code ?? "");
  const db = await readDb();
  const group = db.groups.find((item) => item.code === normalizedCode);

  if (!group) return NextResponse.json({ error: "Invalid group code" }, { status: 404 });

  const existingMembership = db.groupMembers.find((member) => member.userId === session.userId && member.groupId === group.id);
  if (!existingMembership) {
    addUserToGroup(db, session.userId, group.id, group.ownerId === session.userId ? "owner" : "member");
    track("group_joined", { userId: session.userId, groupId: group.id, groupCode: group.code });
  }

  await writeDb(db);
  return NextResponse.json({
    group: buildGroupView(db, group, session.userId, originFromRequest(request)),
    message: "Joined group"
  });
}
