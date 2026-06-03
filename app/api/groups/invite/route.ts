import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { addUserToGroup, buildGroupView, currentUserGroup } from "@/lib/group-service";
import { readDb, writeDb } from "@/lib/server-db";
import { uid } from "@/lib/utils";

function originFromRequest(request: Request) {
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { email } = (await request.json()) as { email: string };
  const normalizedEmail = email?.trim().toLowerCase();
  if (!normalizedEmail?.includes("@")) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });

  const db = await readDb();
  const group = currentUserGroup(db, session.userId);
  if (!group) return NextResponse.json({ error: "Create or join a group first" }, { status: 400 });

  const membership = db.groupMembers.find((member) => member.groupId === group.id && member.userId === session.userId);
  if (!membership || membership.role !== "owner") return NextResponse.json({ error: "Only the group owner can invite members" }, { status: 403 });

  const invitedUser = db.users.find((user) => user.email === normalizedEmail);
  if (invitedUser) {
    addUserToGroup(db, invitedUser.id, group.id, invitedUser.id === group.ownerId ? "owner" : "member");
  } else if (!db.groupInvites.some((invite) => invite.email === normalizedEmail && invite.groupId === group.id && invite.status === "pending")) {
    db.groupInvites.push({
      id: uid("invite"),
      email: normalizedEmail,
      groupId: group.id,
      invitedBy: session.userId,
      createdAt: new Date().toISOString(),
      status: "pending"
    });
  }

  await writeDb(db);
  console.log("Ascend group invite", { email: normalizedEmail, groupCode: group.code, inviteLink: `${originFromRequest(request)}/join/${group.code}` });
  return NextResponse.json({
    group: buildGroupView(db, group, session.userId, originFromRequest(request)),
    message: "Invite sent"
  });
}
