import { NextResponse } from "next/server";
import { z } from "zod";
import { requireCoordinatorApi } from "@/lib/api-coordinator";
import {
  getCoordinatorBunga,
  reviewVoucherRedemption,
} from "@/lib/coordinator-bunga";
import { copy } from "@/lib/copy";

const reviewSchema = z.object({
  redemptionId: z.string().trim().min(1),
  action: z.enum(["fulfill", "cancel"]),
});

export async function POST(request: Request) {
  const auth = await requireCoordinatorApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  let result;
  try {
    result = await reviewVoucherRedemption({
      reviewerId: auth.session.user.id,
      redemptionId: parsed.data.redemptionId,
      action: parsed.data.action,
    });
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }

  if (result.error === "missing") {
    return NextResponse.json({ error: copy.state.error }, { status: 404 });
  }
  if (result.error === "handled") {
    return NextResponse.json(
      { error: copy.bungaReview.alreadyHandled },
      { status: 409 },
    );
  }

  try {
    return NextResponse.json(await getCoordinatorBunga());
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
}
