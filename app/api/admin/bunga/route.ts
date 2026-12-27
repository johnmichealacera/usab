import { NextResponse } from "next/server";
import { requireCoordinatorApi } from "@/lib/api-coordinator";
import { getCoordinatorBunga } from "@/lib/coordinator-bunga";
import { copy } from "@/lib/copy";

export async function GET() {
  const auth = await requireCoordinatorApi();
  if (auth.error) return auth.error;

  try {
    return NextResponse.json(await getCoordinatorBunga());
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
}
