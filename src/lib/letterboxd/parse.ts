import Papa from "papaparse";
import type { UserReview } from "@/lib/domain/types";

/**
 * Letterboxd exports a ZIP of CSVs from Settings -> Data. The relevant files
 * (`ratings.csv`, `reviews.csv`, `diary.csv`) share a common set of columns;
 * reviews/diary simply add a few more. We parse whichever the user uploads and
 * merge them, since there is no public Letterboxd API to read from.
 */
interface Row {
  Date?: string;
  Name?: string;
  Year?: string;
  "Letterboxd URI"?: string;
  Rating?: string;
  Rewatch?: string;
  Review?: string;
  Tags?: string;
  "Watched Date"?: string;
}

/**
 * Build a stable id from the film's title + year.
 *
 * We deliberately do NOT use the "Letterboxd URI" column: it differs per file
 * (ratings.csv carries the film URI, while reviews.csv/diary.csv carry a unique
 * per-entry `boxd.it` link), so keying on it produces a duplicate for every
 * film that appears in more than one export - and one per rewatch. Title+year
 * is the canonical key that collapses them into a single film.
 */
function makeId(title: string, year: string): string {
  return `${title}-${year}`
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .toLowerCase()
    .replace(/^-+|-+$/g, "");
}

function parseTags(value: string | undefined): string[] | undefined {
  if (!value) return undefined;
  const tags = value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  return tags.length ? tags : undefined;
}

function parseRating(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Letterboxd stores review bodies as HTML. Strip tags down to plain text
 * (keeping paragraph/line breaks) and decode the common entities, so reviews
 * render cleanly instead of showing raw `<b>`/`<br>` markup.
 */
export function cleanReview(html: string | undefined): string | undefined {
  if (!html) return undefined;
  const text = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p>/gi, "\n\n")
    .replace(/<\/?p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text || undefined;
}

/** Parse one Letterboxd CSV file into review records (all `status: pending`). */
export function parseLetterboxdCsv(csv: string): UserReview[] {
  const { data } = Papa.parse<Row>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  const reviews: UserReview[] = [];
  for (const row of data) {
    const title = row.Name?.trim();
    if (!title) continue;
    const year = row.Year?.trim() ?? "";
    const uri = row["Letterboxd URI"]?.trim() ?? "";
    reviews.push({
      id: makeId(title, year),
      title,
      year,
      rating: parseRating(row.Rating),
      reviewText: cleanReview(row.Review),
      rewatch: row.Rewatch?.trim().toLowerCase() === "yes" || undefined,
      tags: parseTags(row.Tags),
      watchedDate: row["Watched Date"]?.trim() || undefined,
      loggedDate: row.Date?.trim() || undefined,
      letterboxdUri: uri || undefined,
      status: "pending",
    });
  }
  return reviews;
}

/**
 * Merge groups of parsed reviews by id, preferring the richest data. Existing
 * match state (`imdbId`/`status`) is preserved so re-importing never undoes a
 * resolution that already happened.
 */
export function mergeReviews(groups: UserReview[][]): UserReview[] {
  const byId = new Map<string, UserReview>();
  for (const group of groups) {
    for (const incoming of group) {
      const existing = byId.get(incoming.id);
      if (!existing) {
        byId.set(incoming.id, incoming);
        continue;
      }
      byId.set(incoming.id, {
        ...existing,
        ...incoming,
        rating: incoming.rating ?? existing.rating,
        reviewText: incoming.reviewText ?? existing.reviewText,
        tags: incoming.tags ?? existing.tags,
        watchedDate: incoming.watchedDate ?? existing.watchedDate,
        loggedDate: incoming.loggedDate ?? existing.loggedDate,
        imdbId: existing.imdbId ?? incoming.imdbId,
        status: existing.imdbId ? existing.status : incoming.status,
      });
    }
  }
  return [...byId.values()];
}
