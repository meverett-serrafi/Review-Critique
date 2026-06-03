import { NextRequest, NextResponse } from "next/server";
import { refreshScores } from "@/lib/reviews/service";
import { OmdbError } from "@/lib/omdb/client";

export const runtime = "nodejs";

const DEFAULT_LIMIT = 15;
const MAX_LIMIT = 50;

/** Refreshes a window of cached movies from OMDb. Called in a loop by the UI. */
export async function POST(req: NextRequest) {
  let offset = 0;
  let limit = DEFAULT_LIMIT;
  try {
    const body = await req.json();
    if (typeof body?.offset === "number") offset = Math.max(0, Math.floor(body.offset));
    if (typeof body?.limit === "number") {
      limit = Math.min(Math.max(Math.floor(body.limit), 1), MAX_LIMIT);
    }
  } catch {
    // Use defaults.
  }

  try {
    return NextResponse.json(await refreshScores(offset, limit));
  } catch (err) {
    if (err instanceof OmdbError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    throw err;
  }
}
