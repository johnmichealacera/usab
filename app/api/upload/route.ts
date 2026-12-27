import { NextResponse } from "next/server";
import { copy } from "@/lib/copy";
import { imageProblem, saveImage } from "@/lib/save-image";
import { requireUploadApi } from "@/lib/upload-access";

export async function POST(request: Request) {
  const auth = await requireUploadApi();
  if (auth.error) return auth.error;

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: copy.upload.missing }, { status: 400 });
  }

  const problem = imageProblem(file);
  if (problem === "type") {
    return NextResponse.json({ error: copy.upload.badType }, { status: 400 });
  }
  if (problem === "size") {
    return NextResponse.json({ error: copy.upload.tooBig }, { status: 400 });
  }

  const url = await saveImage(file, auth.session.user.id);
  if (!url) {
    return NextResponse.json({ error: copy.upload.failed }, { status: 500 });
  }

  return NextResponse.json({ url });
}
