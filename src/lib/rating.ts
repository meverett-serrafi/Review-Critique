import type { AggregateScores } from "@/lib/domain/types";

export const MAX_STARS = 5;

/** Convert Letterboxd stars (0.5 - 5) to a 0-100 scale for comparison. */
export function starsToScore(stars: number): number {
  return Math.round((stars / MAX_STARS) * 100);
}

/** Convert a 0-100 score back to the nearest half-star (0 - 5). */
export function scoreToStars(score: number): number {
  return Math.round((score / 100) * MAX_STARS * 2) / 2;
}

/** Average of whichever public scores are available, or null if none are. */
export function averageScore(scores: AggregateScores): number | null {
  const values = [scores.imdb, scores.rottenTomatoes, scores.metacritic].filter(
    (v): v is number => typeof v === "number"
  );
  if (values.length === 0) return null;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

/** Which side of the crowd a rating falls on. Drives qualitative wording. */
export type Agreement = "aligned" | "higher" | "lower";

export interface Contrarian {
  yourScore: number; // your rating on a 0-100 scale (used for the visual track)
  crowdScore: number; // averaged public score, 0-100 (used for the visual track)
  delta: number; // yourScore - crowdScore; kept internally for ranking only
  agreement: Agreement;
  verdict: string; // human-readable, no numbers
}

/** Compare a star rating against the public consensus. */
export function contrarian(
  stars: number,
  scores: AggregateScores
): Contrarian | null {
  const crowd = averageScore(scores);
  if (crowd === null) return null;
  const yourScore = starsToScore(stars);
  const delta = yourScore - crowd;
  return {
    yourScore,
    crowdScore: crowd,
    delta,
    agreement: agreementFor(delta),
    verdict: verdictFor(delta),
  };
}

const ALIGNED_THRESHOLD = 7;

function agreementFor(delta: number): Agreement {
  if (Math.abs(delta) <= ALIGNED_THRESHOLD) return "aligned";
  return delta > 0 ? "higher" : "lower";
}

/** A descriptive (non-numeric) take on how your rating compares to the crowd. */
function verdictFor(delta: number): string {
  const magnitude = Math.abs(delta);
  if (magnitude <= ALIGNED_THRESHOLD) {
    return "You're right there with everyone else";
  }
  if (delta > 0) {
    if (magnitude <= 20) return "You liked this a bit more than most";
    if (magnitude <= 35) return "You're a fan - well above the crowd";
    return "Total outlier - you loved this way more than everyone else";
  }
  if (magnitude <= 20) return "You were a little cooler on this than most";
  if (magnitude <= 35) return "Tough critic - you rated this below the crowd";
  return "Total outlier - this landed far worse for you than for everyone else";
}

/** A one-line "what kind of viewer are you" label from the average gap. */
export function viewerProfile(averageDelta: number | null): string {
  if (averageDelta === null) return "-";
  if (Math.abs(averageDelta) <= ALIGNED_THRESHOLD) return "Right with the crowd";
  return averageDelta > 0 ? "More generous than most" : "Harder to impress";
}
