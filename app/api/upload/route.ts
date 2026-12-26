import { NextResponse } from "next/server";
import { requireMemberApi } from "@/lib/api-member";
import { copy } from "@/lib/copy";
import { db } from "@/lib/db";
import { isAllowedImage, saveImage } from "@/lib/save-image";

export async function POST(request: Request) {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File) || !isAllowedImage(file)) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  const url = await saveImage(file, auth.session.user.id);
  if (!url) {
    return NextResponse.json({ error: copy.state.error }, { status: 500 });
  }

  await db.user.update({
    where: { id: auth.session.user.id },
    data: { avatarUrl: url },
  });

  return NextResponse.json({ url });
}
