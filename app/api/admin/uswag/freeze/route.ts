import { NextResponse } from "next/server";
import { z } from "zod";
import { requireCoordinatorApi } from "@/lib/api-coordinator";
import { getCoordinatorUswag, grantMemberFreeze } from "@/lib/coordinator-uswag";
import { copy } from "@/lib/copy";

const freezeSchema = z.object({
  userId: z.string().trim().min(1),
});

export async function POST(request: Request) {
  const auth = await requireCoordinatorApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = freezeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  let result;
  try {
    result = await grantMemberFreeze(parsed.data.userId);
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
  if (result.error === "missing") {
    return NextResponse.json({ error: copy.state.error }, { status: 404 });
  }
  if (result.error === "limit") {
    return NextResponse.json(
      { error: copy.uswagReview.freezeAtLimit },
      { status: 409 },
    );
  }

  try {
    return NextResponse.json(await getCoordinatorUswag());
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
}
