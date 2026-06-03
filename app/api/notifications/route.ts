import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { notificationViews } from "@/lib/notification-service";
import { readDb } from "@/lib/server-db";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readDb();
  const notifications = notificationViews(db, session.userId);
  return NextResponse.json({
    notifications,
    unreadCount: notifications.filter((notification) => !notification.isRead).length
  });
}

export async function PATCH() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { writeDb } = await import("@/lib/server-db");
  const db = await readDb();
  db.notifications = db.notifications.map((notification) =>
    notification.userId === session.userId ? { ...notification, isRead: true } : notification
  );
  await writeDb(db);

  const notifications = notificationViews(db, session.userId);
  return NextResponse.json({ notifications, unreadCount: 0 });
}
