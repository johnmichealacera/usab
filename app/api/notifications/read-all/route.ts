import { NextResponse } from "next/server";
import { requireMemberApi } from "@/lib/api-member";
import { db } from "@/lib/db";

export async function POST() {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  await db.notification.updateMany({
    where: { userId: auth.session.user.id, readAt: null },
    data: { readAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}
