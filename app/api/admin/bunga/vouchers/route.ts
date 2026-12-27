import { NextResponse } from "next/server";
import { z } from "zod";
import { requireCoordinatorApi } from "@/lib/api-coordinator";
import { getCoordinatorBunga, saveVoucher } from "@/lib/coordinator-bunga";
import { copy } from "@/lib/copy";

const voucherSchema = z.object({
  id: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1).max(80),
  cost: z.number().int().positive(),
  stock: z.number().int().min(0),
});

export async function POST(request: Request) {
  const auth = await requireCoordinatorApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = voucherSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  let result;
  try {
    result = await saveVoucher(parsed.data);
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
  if (result.error === "missing") {
    return NextResponse.json({ error: copy.state.error }, { status: 404 });
  }

  try {
    return NextResponse.json(await getCoordinatorBunga());
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
}
