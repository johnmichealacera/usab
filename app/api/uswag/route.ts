import { NextResponse } from "next/server";
import { requireMemberApi } from "@/lib/api-member";
import { copy } from "@/lib/copy";
import { getMemberUswag, submitMemberDay } from "@/lib/member-uswag";
import { isAllowedImage, saveImage } from "@/lib/save-image";

export async function GET() {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const uswag = await getMemberUswag(auth.session.user.id);
  if (!uswag) {
    return NextResponse.json({ error: copy.home.noJourney }, { status: 404 });
  }

  return NextResponse.json(uswag);
}

export async function POST(request: Request) {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const formData = await request.formData();
  const file = formData.get("file");
  const noteValue = formData.get("note");
  const note =
    typeof noteValue === "string" && noteValue.trim()
      ? noteValue.trim().slice(0, 280)
      : null;

  if (!(file instanceof File) || !isAllowedImage(file)) {
    return NextResponse.json({ error: copy.uswag.photoRequired }, { status: 400 });
  }

  const photoUrl = await saveImage(file, auth.session.user.id);
  if (!photoUrl) {
    return NextResponse.json({ error: copy.state.error }, { status: 500 });
  }

  const result = await submitMemberDay({
    userId: auth.session.user.id,
    photoUrl,
    note,
  });

  if (result.error === "locked") {
    return NextResponse.json({ error: copy.uswag.alreadySubmitted }, { status: 409 });
  }
  if (result.error) {
    return NextResponse.json({ error: copy.home.noJourney }, { status: 404 });
  }

  const uswag = await getMemberUswag(auth.session.user.id);
  return NextResponse.json(uswag);
}
