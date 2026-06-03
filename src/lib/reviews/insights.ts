import type { ReviewWithMovie } from "./service";
import { averageScore, starsToScore } from "@/lib/rating";

export interface AgreementBreakdown {
  aligned: number;
  higher: number;
  lower: number;
}

export interface GroupStat {
  key: string;
  count: number;
  averageDelta: number; // signed mean (your - crowd), 0-100 scale
}

export interface CloserTo {
  audienceGap: number | null; // mean |you - IMDb| (audience proxy)
  criticGap: number | null; // mean |you - RT/Metacritic avg| (critic proxy)
  verdict: string;
}

export interface Insights {
  ratedCount: number;
  comparableCount: number;
  averageStars: number | null;
  agreement: AgreementBreakdown;
  ratingHistogram: Array<{ stars: number; count: number }>;
  byGenre: GroupStat[];
  byDecade: GroupStat[];
  closerTo: CloserTo | null;
  biggestDisagreements: ReviewWithMovie[];
  biggestAgreements: ReviewWithMovie[];
}

/** Only films the user rated AND that have public scores to compare against. */
function comparable(items: ReviewWithMovie[]): ReviewWithMovie[] {
  return items.filter(
    (i) => i.comparison !== null && i.review.rating !== undefined
  );
}

function buildHistogram(items: ReviewWithMovie[]) {
  const buckets = new Map<number, number>();
  for (let s = 0.5; s <= 5; s += 0.5) buckets.set(s, 0);
  for (const { review } of items) {
    if (review.rating !== undefined && buckets.has(review.rating)) {
      buckets.set(review.rating, (buckets.get(review.rating) ?? 0) + 1);
    }
  }
  return [...buckets.entries()].map(([stars, count]) => ({ stars, count }));
}

function groupDeltas(
  pairs: Array<{ keys: string[]; delta: number }>,
  minCount: number
): GroupStat[] {
  const acc = new Map<string, { sum: number; count: number }>();
  for (const { keys, delta } of pairs) {
    for (const key of keys) {
      const cur = acc.get(key) ?? { sum: 0, count: 0 };
      cur.sum += delta;
      cur.count += 1;
      acc.set(key, cur);
    }
  }
  return [...acc.entries()]
    .filter(([, v]) => v.count >= minCount)
    .map(([key, v]) => ({
      key,
      count: v.count,
      averageDelta: Math.round(v.sum / v.count),
    }));
}

function decadeOf(year: string): string | null {
  const n = parseInt(year, 10);
  if (!Number.isFinite(n)) return null;
  return `${Math.floor(n / 10) * 10}s`;
}

function computeCloserTo(items: ReviewWithMovie[]): CloserTo | null {
  let audSum = 0;
  let audCount = 0;
  let critSum = 0;
  let critCount = 0;

  for (const { review, movie } of items) {
    if (!movie || review.rating === undefined) continue;
    const you = starsToScore(review.rating);
    if (movie.scores.imdb !== undefined) {
      audSum += Math.abs(you - movie.scores.imdb);
      audCount += 1;
    }
    const critic = averageScore({
      rottenTomatoes: movie.scores.rottenTomatoes,
      metacritic: movie.scores.metacritic,
    });
    if (critic !== null) {
      critSum += Math.abs(you - critic);
      critCount += 1;
    }
  }

  if (audCount === 0 && critCount === 0) return null;
  const audienceGap = audCount ? Math.round(audSum / audCount) : null;
  const criticGap = critCount ? Math.round(critSum / critCount) : null;

  let verdict: string;
  if (audienceGap !== null && criticGap !== null) {
    const diff = Math.abs(audienceGap - criticGap);
    if (diff <= 2) verdict = "You land about evenly between critics and audiences";
    else if (audienceGap < criticGap)
      verdict = "Your taste tracks regular audiences more than critics";
    else verdict = "Your taste tracks critics more than the average audience";
  } else {
    verdict = "Not enough split data to compare critics vs audiences";
  }

  return { audienceGap, criticGap, verdict };
}

/** Derive every insight from the joined review+movie list. */
export function computeInsights(items: ReviewWithMovie[]): Insights {
  const rated = items.filter((i) => i.review.rating !== undefined);
  const comp = comparable(items);

  const agreement: AgreementBreakdown = { aligned: 0, higher: 0, lower: 0 };
  for (const { comparison } of comp) {
    if (comparison) agreement[comparison.agreement] += 1;
  }

  const genrePairs = comp.map((i) => ({
    keys: (i.movie?.genre ?? "")
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean),
    delta: i.comparison!.delta,
  }));
  const byGenre = groupDeltas(genrePairs, 3)
    .sort((a, b) => Math.abs(b.averageDelta) - Math.abs(a.averageDelta))
    .slice(0, 8);

  const decadePairs = comp
    .map((i) => ({ decade: decadeOf(i.movie?.year ?? ""), delta: i.comparison!.delta }))
    .filter((p): p is { decade: string; delta: number } => p.decade !== null)
    .map((p) => ({ keys: [p.decade], delta: p.delta }));
  const byDecade = groupDeltas(decadePairs, 2).sort((a, b) =>
    a.key.localeCompare(b.key)
  );

  const sortedByGap = [...comp].sort(
    (a, b) => Math.abs(b.comparison!.delta) - Math.abs(a.comparison!.delta)
  );

  const averageStars =
    rated.length === 0
      ? null
      : rated.reduce((sum, i) => sum + (i.review.rating ?? 0), 0) / rated.length;

  return {
    ratedCount: rated.length,
    comparableCount: comp.length,
    averageStars,
    agreement,
    ratingHistogram: buildHistogram(rated),
    byGenre,
    byDecade,
    closerTo: computeCloserTo(comp),
    biggestDisagreements: sortedByGap.slice(0, 6),
    biggestAgreements: sortedByGap.slice(-6).reverse(),
  };
}
