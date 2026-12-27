import { NextResponse } from "next/server";
import { requireMemberApi } from "@/lib/api-member";
import { getMemberBunga } from "@/lib/member-bunga";

export async function GET() {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  return NextResponse.json(await getMemberBunga(auth.session.user.id));
}
