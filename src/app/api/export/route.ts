import { NextResponse } from "next/server";
import { moviesRepo, reviewsRepo } from "@/lib/storage";

export const runtime = "nodejs";

/** Streams a downloadable JSON backup of all reviews + cached movies. */
export async function GET() {
  const [reviews, movies] = await Promise.all([
    reviewsRepo.list(),
    moviesRepo.list(),
  ]);

  const body = JSON.stringify(
    { exportedAt: new Date().toISOString(), reviews, movies },
    null,
    2
  );

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="review-critique-backup.json"',
    },
  });
}
