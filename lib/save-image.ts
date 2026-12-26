import { mkdir, writeFile } from "fs/promises";
import { join } from "path";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export function isAllowedImage(file: File) {
  return allowedTypes.has(file.type) && file.size <= 2_000_000;
}

export async function saveImage(file: File, ownerId: string) {
  const cloudinaryUrl = process.env.CLOUDINARY_URL;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

  if (cloudinaryUrl && uploadPreset) {
    const cloudForm = new FormData();
    cloudForm.append("file", file);
    cloudForm.append("upload_preset", uploadPreset);
    const apiKey = process.env.CLOUDINARY_API_KEY;
    if (apiKey) cloudForm.append("api_key", apiKey);

    const res = await fetch(cloudinaryUrl, { method: "POST", body: cloudForm });
    const data = (await res.json().catch(() => null)) as { secure_url?: string } | null;
    if (!res.ok || !data?.secure_url) return null;
    return data.secure_url;
  }

  const bytes = await file.arrayBuffer();
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const filename = `${ownerId}-${Date.now()}.${ext}`;
  const uploadDir = join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(join(uploadDir, filename), Buffer.from(bytes));
  return `/uploads/${filename}`;
}
