import { NextResponse } from "next/server";
import { z } from "zod";
import { requireCoordinatorApi } from "@/lib/api-coordinator";
import { getCoordinatorUswag, reviewDaySubmission } from "@/lib/coordinator-uswag";
import { copy } from "@/lib/copy";

const reviewSchema = z.object({
  submissionId: z.string().trim().min(1),
  action: z.enum(["approve", "reject"]),
  reviewNote: z.string().trim().max(280).optional(),
});

export async function POST(request: Request) {
  const auth = await requireCoordinatorApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  const reviewNote = parsed.data.reviewNote?.trim() || null;
  if (parsed.data.action === "reject" && !reviewNote) {
    return NextResponse.json(
      { error: copy.uswagReview.feedbackRequired },
      { status: 400 },
    );
  }

  let result;
  try {
    result = await reviewDaySubmission({
      reviewerId: auth.session.user.id,
      submissionId: parsed.data.submissionId,
      action: parsed.data.action,
      reviewNote,
    });
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }

  if (result.error === "feedback") {
    return NextResponse.json(
      { error: copy.uswagReview.feedbackRequired },
      { status: 400 },
    );
  }
  if (result.error === "missing") {
    return NextResponse.json({ error: copy.state.error }, { status: 404 });
  }
  if (result.error === "reviewed") {
    return NextResponse.json(
      { error: copy.uswagReview.alreadyReviewed },
      { status: 409 },
    );
  }

  try {
    return NextResponse.json(await getCoordinatorUswag());
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
}
