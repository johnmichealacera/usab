import { NextResponse } from "next/server";
import { requireCoordinatorApi } from "@/lib/api-coordinator";
import { getCoordinatorUswag } from "@/lib/coordinator-uswag";
import { copy } from "@/lib/copy";

export async function GET() {
  const auth = await requireCoordinatorApi();
  if (auth.error) return auth.error;

  try {
    return NextResponse.json(await getCoordinatorUswag());
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
}
