import { NextResponse } from "next/server";
import { clearAllData } from "@/lib/reviews/service";

export const runtime = "nodejs";

/** Deletes all stored reviews and cached movies. */
export async function DELETE() {
  await clearAllData();
  return NextResponse.json({ ok: true });
}
