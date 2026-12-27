import { NextResponse } from "next/server";
import { z } from "zod";
import { requireMemberApi } from "@/lib/api-member";
import { copy } from "@/lib/copy";
import { getMemberBunga, redeemMemberVoucher } from "@/lib/member-bunga";

const redeemSchema = z.object({
  voucherId: z.string().trim().min(1),
});

export async function POST(request: Request) {
  const auth = await requireMemberApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = redeemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  const result = await redeemMemberVoucher(auth.session.user.id, parsed.data.voucherId);
  if (result.error === "missing") {
    return NextResponse.json({ error: copy.state.error }, { status: 404 });
  }
  if (result.error === "stock") {
    return NextResponse.json({ error: copy.bunga.noStock }, { status: 409 });
  }
  if (result.error === "balance") {
    return NextResponse.json({ error: copy.bunga.notEnough }, { status: 409 });
  }

  return NextResponse.json(await getMemberBunga(auth.session.user.id));
}
