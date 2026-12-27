import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { copy } from "@/lib/copy";

export async function requireCoordinatorApi() {
  const session = await getAuthSession();

  if (!session?.user) {
    return {
      session: null,
      error: NextResponse.json({ error: copy.auth.unauthorized }, { status: 401 }),
    };
  }

  if (session.user.role !== "COORDINATOR" && session.user.role !== "ADMIN") {
    return {
      session: null,
      error: NextResponse.json({ error: copy.auth.forbidden }, { status: 403 }),
    };
  }

  return { session, error: null };
}
