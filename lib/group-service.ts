import { todayKey } from "@/lib/date";
import { stateForUser } from "@/lib/server-db";
import type { Database, Group, GroupMemberView, GroupView } from "@/lib/types";
import { uid } from "@/lib/utils";

const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomFrom(source: string, length: number) {
  return Array.from({ length }, () => source[Math.floor(Math.random() * source.length)]).join("");
}

export function normalizeGroupCode(code: string) {
  return code.trim().toUpperCase();
}

export function generateGroupCode(groupName: string, db: Database) {
  const wordPrefix = groupName
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 3)
    .toUpperCase();
  const prefix = wordPrefix.length === 3 ? wordPrefix : `ASC`.slice(0, 3 - wordPrefix.length) + wordPrefix;

  for (let index = 0; index < 50; index += 1) {
    const suffix = index % 2 === 0 ? randomFrom("0123456789", 5) : randomFrom(chars, 5);
    const code = `${prefix || randomFrom(letters, 3)}-${suffix}`;
    if (!db.groups.some((group) => group.code === code)) return code;
  }

  return `ASC-${uid("grp").slice(-5).toUpperCase()}`;
}

export function removeUserFromGroups(db: Database, userId: string) {
  db.groupMembers = db.groupMembers.filter((member) => member.userId !== userId);
}

export function addUserToGroup(db: Database, userId: string, groupId: string, role: "owner" | "member" = "member") {
  removeUserFromGroups(db, userId);
  db.groupMembers.push({
    id: uid("member"),
    userId,
    groupId,
    role,
    joinedAt: new Date().toISOString()
  });
}

function memberStatus(member: GroupMemberView): GroupMemberView {
  return member;
}

export function buildGroupView(db: Database, group: Group, userId: string, origin: string): GroupView | null {
  const currentMembership = db.groupMembers.find((member) => member.groupId === group.id && member.userId === userId);
  if (!currentMembership) return null;

  const today = todayKey();
  const members = db.groupMembers
    .filter((member) => member.groupId === group.id)
    .map((member) => {
      const user = db.users.find((item) => item.id === member.userId);
      const appState = stateForUser(db, member.userId);
      const goals = appState.goals;
      const completeCount = goals.filter((goal) => goal.completions.includes(today)).length;
      const missedCount = goals.filter((goal) => goal.misses.includes(today)).length;
      const dailyStatus = goals.length > 0 && completeCount === goals.length ? "complete" : missedCount > 0 ? "missed" : "at risk";
      return memberStatus({
        id: member.userId,
        name: user?.name ?? appState.user?.name ?? "Ascender",
        email: user?.email ?? appState.user?.email ?? "",
        role: member.role,
        streak: goals.reduce((sum, goal) => sum + goal.streak, 0),
        dailyStatus
      });
    });

  return {
    id: group.id,
    name: group.name,
    code: group.code,
    ownerId: group.ownerId,
    role: currentMembership.role,
    inviteLink: `${origin}/join/${group.code}`,
    members,
    pendingInvites: db.groupInvites.filter((invite) => invite.groupId === group.id && invite.status === "pending")
  };
}

export function currentUserGroup(db: Database, userId: string) {
  const membership = db.groupMembers.find((member) => member.userId === userId);
  if (!membership) return null;
  return db.groups.find((group) => group.id === membership.groupId) ?? null;
}
