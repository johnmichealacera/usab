import { NextResponse } from "next/server";
import { z } from "zod";
import { requireMemberApi } from "@/lib/api-member";
import { copy } from "@/lib/copy";
import { db } from "@/lib/db";
import { isStoredImageUrl } from "@/lib/save-image";

const profileSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    orgLabel: z.string().trim().max(80).optional(),
    hideRecognition: z.boolean().optional(),
    avatarUrl: z.string().trim().min(1).optional(),
  })
  .refine(
    (value) =>
      value.name !== undefined ||
      value.hideRecognition !== undefined ||
      value.avatarUrl !== undefined,
  );

const profileSelect = {
  name: true,
  email: true,
  affiliationType: true,
  orgLabel: true,
  avatarUrl: true,
  consentStatus: true,
  hideRecognition: true,
} as const;

export async function GET() {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const profile = await db.user.findUnique({
    where: { id: auth.session.user.id },
    select: profileSelect,
  });

  return NextResponse.json(profile);
}

export async function PATCH(request: Request) {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  if (parsed.data.avatarUrl && !isStoredImageUrl(parsed.data.avatarUrl)) {
    return NextResponse.json({ error: copy.upload.failed }, { status: 400 });
  }

  const profile = await db.user.update({
    where: { id: auth.session.user.id },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.orgLabel !== undefined
        ? { orgLabel: parsed.data.orgLabel || null }
        : {}),
      ...(parsed.data.hideRecognition !== undefined
        ? { hideRecognition: parsed.data.hideRecognition }
        : {}),
      ...(parsed.data.avatarUrl !== undefined
        ? { avatarUrl: parsed.data.avatarUrl }
        : {}),
    },
    select: profileSelect,
  });

  return NextResponse.json(profile);
}
