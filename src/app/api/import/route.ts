import { NextRequest, NextResponse } from "next/server";
import { parseLetterboxdCsv } from "@/lib/letterboxd/parse";
import { importReviews } from "@/lib/reviews/service";

export const runtime = "nodejs";

/** Accepts one or more Letterboxd CSV files (multipart `files`) and stores them. */
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const files = form
    .getAll("files")
    .filter((f): f is File => f instanceof File);

  if (files.length === 0) {
    return NextResponse.json(
      { error: "No CSV files were uploaded." },
      { status: 400 }
    );
  }

  const groups = await Promise.all(
    files.map(async (file) => parseLetterboxdCsv(await file.text()))
  );

  const result = await importReviews(groups.flat());
  return NextResponse.json(result);
}
