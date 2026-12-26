import { NextResponse } from "next/server";
import { requireMemberApi } from "@/lib/api-member";
import { copy } from "@/lib/copy";
import { db } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const { id } = await params;
  const notification = await db.notification.findFirst({
    where: { id, userId: auth.session.user.id },
    select: {
      id: true,
      title: true,
      body: true,
      readAt: true,
      createdAt: true,
    },
  });

  if (!notification) {
    return NextResponse.json({ error: copy.auth.forbidden }, { status: 404 });
  }

  return NextResponse.json(notification);
}

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const { id } = await params;
  const existing = await db.notification.findFirst({
    where: { id, userId: auth.session.user.id },
    select: { id: true, readAt: true },
  });

  if (!existing) {
    return NextResponse.json({ error: copy.auth.forbidden }, { status: 404 });
  }

  const notification = await db.notification.update({
    where: { id: existing.id },
    data: { readAt: existing.readAt ?? new Date() },
    select: {
      id: true,
      title: true,
      body: true,
      readAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json(notification);
}
