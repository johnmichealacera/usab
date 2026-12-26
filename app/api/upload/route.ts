import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { NextResponse } from "next/server";
import { requireMemberApi } from "@/lib/api-member";
import { copy } from "@/lib/copy";
import { db } from "@/lib/db";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File) || !allowedTypes.has(file.type) || file.size > 2_000_000) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  const cloudinaryUrl = process.env.CLOUDINARY_URL;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
  let url: string;

  if (cloudinaryUrl && uploadPreset) {
    const cloudForm = new FormData();
    cloudForm.append("file", file);
    cloudForm.append("upload_preset", uploadPreset);
    const apiKey = process.env.CLOUDINARY_API_KEY;
    if (apiKey) cloudForm.append("api_key", apiKey);

    const res = await fetch(cloudinaryUrl, { method: "POST", body: cloudForm });
    const data = (await res.json().catch(() => null)) as { secure_url?: string } | null;
    if (!res.ok || !data?.secure_url) {
      return NextResponse.json({ error: copy.state.error }, { status: 500 });
    }
    url = data.secure_url;
  } else {
    const bytes = await file.arrayBuffer();
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const filename = `${auth.session.user.id}-${Date.now()}.${ext}`;
    const uploadDir = join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), Buffer.from(bytes));
    url = `/uploads/${filename}`;
  }

  await db.user.update({
    where: { id: auth.session.user.id },
    data: { avatarUrl: url },
  });

  return NextResponse.json({ url });
}
