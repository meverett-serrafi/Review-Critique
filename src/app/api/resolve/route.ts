import { NextRequest, NextResponse } from "next/server";
import { resolvePending } from "@/lib/reviews/service";
import { OmdbError } from "@/lib/omdb/client";

export const runtime = "nodejs";

const DEFAULT_LIMIT = 15;
const MAX_LIMIT = 50;

/** Resolves a batch of pending reviews to movies. Called in a loop by the UI. */
export async function POST(req: NextRequest) {
  let limit = DEFAULT_LIMIT;
  try {
    const body = await req.json();
    if (typeof body?.limit === "number") {
      limit = Math.min(Math.max(Math.floor(body.limit), 1), MAX_LIMIT);
    }
  } catch {
    // No body - use the default batch size.
  }

  try {
    const progress = await resolvePending(limit);
    return NextResponse.json(progress);
  } catch (err) {
    if (err instanceof OmdbError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    throw err;
  }
}
