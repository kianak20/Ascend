import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { sendCheckInEmail } from "@/lib/email";
import { canSendCheckIn, createNotification, notificationViews, usersShareGroup } from "@/lib/notification-service";
import { readDb, writeDb } from "@/lib/server-db";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId, focus } = (await request.json()) as { userId: string; focus?: string };
  if (!userId || userId === session.userId) return NextResponse.json({ error: "Choose a valid group member" }, { status: 400 });

  const db = await readDb();
  if (!usersShareGroup(db, session.userId, userId)) {
    return NextResponse.json({ error: "Only group members can send check-ins" }, { status: 403 });
  }

  if (!canSendCheckIn(db, session.userId, userId)) {
    return NextResponse.json({ error: "You already sent a check-in recently. Try again later." }, { status: 429 });
  }

  const sender = db.users.find((user) => user.id === session.userId);
  const receiver = db.users.find((user) => user.id === userId);
  const message = focus
    ? `${sender?.name ?? "Your group"} checked in on your ${focus} goal today. Small progress still counts.`
    : `${sender?.name ?? "Your group"} checked in on you today. Your group believes in you.`;

  createNotification({
    db,
    userId,
    senderId: session.userId,
    type: "accountability_checkin",
    message
  });

  await writeDb(db);

  if (receiver?.email) {
    const dashboardLink = `${process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin}/dashboard`;
    sendCheckInEmail(receiver.email, dashboardLink, message).catch((error) => {
      console.error("Check-in email failed", error);
    });
  }

  return NextResponse.json({
    message: "Check-in sent",
    notifications: notificationViews(db, session.userId),
    unreadCount: notificationViews(db, session.userId).filter((notification) => !notification.isRead).length
  });
}
