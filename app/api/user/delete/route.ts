import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/server-db";

export async function DELETE() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readDb();
  db.users = db.users.filter((user) => user.id !== session.userId);
  delete db.states[session.userId];
  db.groupMembers = db.groupMembers.filter((member) => member.userId !== session.userId);
  db.groupInvites = db.groupInvites.filter((invite) => invite.invitedBy !== session.userId);
  db.likes = db.likes.filter((like) => like.userId !== session.userId);
  db.notifications = db.notifications.filter((notification) => notification.userId !== session.userId && notification.senderId !== session.userId);
  db.groups = db.groups.filter((group) => group.ownerId !== session.userId);
  const groupIds = new Set(db.groups.map((group) => group.id));
  db.groupMembers = db.groupMembers.filter((member) => groupIds.has(member.groupId));
  db.groupInvites = db.groupInvites.filter((invite) => groupIds.has(invite.groupId));
  await writeDb(db);
  await clearSessionCookie();

  return NextResponse.json({ ok: true });
}
