import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { isUnder18 } from "@/lib/age";
import { copy } from "@/lib/copy";
import { db } from "@/lib/db";

export async function requireUploadApi() {
  const session = await getAuthSession();

  if (!session?.user) {
    return {
      session: null,
      error: NextResponse.json({ error: copy.auth.unauthorized }, { status: 401 }),
    };
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { birthDate: true, consentStatus: true, status: true },
  });

  if (!user || user.status !== "ACTIVE") {
    return {
      session: null,
      error: NextResponse.json({ error: copy.auth.forbidden }, { status: 403 }),
    };
  }

  const needsConsent =
    user.consentStatus === "PENDING" ||
    (user.birthDate !== null &&
      isUnder18(user.birthDate) &&
      user.consentStatus !== "GRANTED");

  if (needsConsent) {
    return {
      session: null,
      error: NextResponse.json({ error: copy.upload.needConsent }, { status: 403 }),
    };
  }

  return { session, error: null };
}
