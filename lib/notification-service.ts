import { todayKey } from "@/lib/date";
import { currentUserGroup } from "@/lib/group-service";
import { stateForUser } from "@/lib/server-db";
import type { AccountabilityTarget, Database, Notification, NotificationType, NotificationView } from "@/lib/types";
import { uid } from "@/lib/utils";

export const CHECKIN_COOLDOWN_MS = 1000 * 60 * 60 * 2;

export function notificationViews(db: Database, userId: string): NotificationView[] {
  return db.notifications
    .filter((notification) => notification.userId === userId)
    .map((notification) => ({
      ...notification,
      senderName: db.users.find((user) => user.id === notification.senderId)?.name ?? "Ascend"
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function createNotification({
  db,
  userId,
  senderId,
  type,
  message
}: {
  db: Database;
  userId: string;
  senderId?: string;
  type: NotificationType;
  message: string;
}) {
  const notification: Notification = {
    id: uid("notification"),
    userId,
    senderId,
    type,
    message,
    isRead: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(notification);
  return notification;
}

export function findAccountabilityTarget(db: Database, userId: string): AccountabilityTarget | null {
  const group = currentUserGroup(db, userId);
  if (!group) return null;

  const today = todayKey();
  const members = db.groupMembers.filter((member) => member.groupId === group.id && member.userId !== userId);

  for (const member of members) {
    const state = stateForUser(db, member.userId);
    const missedGoal = state.goals.find((goal) => goal.misses.includes(today));
    if (missedGoal) {
      return {
        userId: member.userId,
        name: db.users.find((user) => user.id === member.userId)?.name ?? state.user?.name ?? "Your partner",
        focus: missedGoal.title,
        status: "missed"
      };
    }

    const atRiskGoal = state.goals.find((goal) => !goal.completions.includes(today) && goal.streak >= 1);
    if (atRiskGoal) {
      return {
        userId: member.userId,
        name: db.users.find((user) => user.id === member.userId)?.name ?? state.user?.name ?? "Your partner",
        focus: atRiskGoal.title,
        status: "at risk"
      };
    }
  }

  return null;
}

export function canSendCheckIn(db: Database, senderId: string, userId: string) {
  const cutoff = Date.now() - CHECKIN_COOLDOWN_MS;
  return !db.notifications.some(
    (notification) =>
      notification.userId === userId &&
      notification.senderId === senderId &&
      notification.type === "accountability_checkin" &&
      new Date(notification.createdAt).getTime() > cutoff
  );
}

export function usersShareGroup(db: Database, firstUserId: string, secondUserId: string) {
  const firstMembership = db.groupMembers.find((member) => member.userId === firstUserId);
  const secondMembership = db.groupMembers.find((member) => member.userId === secondUserId);
  return Boolean(firstMembership && secondMembership && firstMembership.groupId === secondMembership.groupId);
}
