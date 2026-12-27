import { NextResponse } from "next/server";
import { z } from "zod";
import { requireCoordinatorApi } from "@/lib/api-coordinator";
import { adjustMemberBunga, getCoordinatorBunga } from "@/lib/coordinator-bunga";
import { copy } from "@/lib/copy";

const adjustSchema = z.object({
  userId: z.string().trim().min(1),
  points: z.number().int().refine((value) => value !== 0),
  reason: z.string().trim().min(1).max(280),
});

export async function POST(request: Request) {
  const auth = await requireCoordinatorApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = adjustSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  let result;
  try {
    result = await adjustMemberBunga({
      reviewerId: auth.session.user.id,
      userId: parsed.data.userId,
      points: parsed.data.points,
      reason: parsed.data.reason,
    });
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
  if (result.error === "missing") {
    return NextResponse.json({ error: copy.state.error }, { status: 404 });
  }
  if (result.error === "self" || result.error === "notMember") {
    return NextResponse.json({ error: copy.bungaReview.notMember }, { status: 403 });
  }
  if (result.error === "belowZero") {
    return NextResponse.json({ error: copy.bungaReview.belowZero }, { status: 409 });
  }

  try {
    return NextResponse.json(await getCoordinatorBunga());
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
}
