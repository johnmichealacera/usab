import { NextResponse } from "next/server";
import { requireMemberApi } from "@/lib/api-member";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const notifications = await db.notification.findMany({
    where: { userId: auth.session.user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      body: true,
      readAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    unread: notifications.filter((item) => !item.readAt).length,
    notifications,
  });
}
