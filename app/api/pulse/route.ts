import { NextResponse } from "next/server";
import { requireMemberApi } from "@/lib/api-member";
import { db } from "@/lib/db";
import { publicAuthorName } from "@/lib/recognition";

export async function GET() {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const posts = await db.pulsePost.findMany({
    orderBy: { publishedAt: "desc" },
    select: {
      id: true,
      title: true,
      body: true,
      kind: true,
      publishedAt: true,
      author: {
        select: {
          name: true,
          consentStatus: true,
          hideRecognition: true,
        },
      },
    },
  });

  return NextResponse.json(
    posts.map((post) => ({
      id: post.id,
      title: post.title,
      body: post.body,
      kind: post.kind,
      publishedAt: post.publishedAt,
      authorName: publicAuthorName(post.author),
      recognitionHidden: Boolean(post.author) && !publicAuthorName(post.author),
    })),
  );
}
