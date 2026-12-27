import { NextResponse } from "next/server";
import { requireCoordinatorApi } from "@/lib/api-coordinator";
import { getCoordinatorUswagHistory } from "@/lib/coordinator-uswag";
import { copy } from "@/lib/copy";

export async function GET(request: Request) {
  const auth = await requireCoordinatorApi();
  if (auth.error) return auth.error;

  const page = Number(new URL(request.url).searchParams.get("page"));

  try {
    return NextResponse.json(await getCoordinatorUswagHistory(page));
  } catch {
    return NextResponse.json({ error: copy.state.error }, { status: 503 });
  }
}
