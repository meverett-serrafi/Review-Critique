import type { Movie, UserReview } from "@/lib/domain/types";
import { moviesRepo, reviewsRepo } from "@/lib/storage";
import { fetchById, fetchByTitle, OmdbError } from "@/lib/omdb/client";
import { contrarian, starsToScore, type Contrarian } from "@/lib/rating";
import { mergeReviews } from "@/lib/letterboxd/parse";

/** A review joined with its matched movie and the computed comparison. */
export interface ReviewWithMovie {
  review: UserReview;
  movie: Movie | null;
  comparison: Contrarian | null;
}

/** Fetch a movie from cache, falling back to OMDB (and caching) on a miss. */
export async function getMovie(imdbId: string): Promise<Movie | null> {
  const cached = await moviesRepo.get(imdbId);
  if (cached) return cached;
  const fresh = await fetchById(imdbId);
  if (fresh) await moviesRepo.put(fresh);
  return fresh;
}

/** Find the user's own review for a given movie, if one exists. */
export async function getReviewForMovie(
  imdbId: string
): Promise<UserReview | null> {
  const reviews = await reviewsRepo.list();
  return reviews.find((r) => r.imdbId === imdbId) ?? null;
}

/** All of the user's reviews, joined to cached movies, newest first. */
export async function listReviewsWithMovies(): Promise<ReviewWithMovie[]> {
  const [reviews, movies] = await Promise.all([
    reviewsRepo.list(),
    moviesRepo.list(),
  ]);
  const movieById = new Map(movies.map((m) => [m.imdbId, m]));

  return reviews
    .map((review) => {
      const movie = review.imdbId
        ? movieById.get(review.imdbId) ?? null
        : null;
      return {
        review,
        movie,
        comparison:
          movie && review.rating !== undefined
            ? contrarian(review.rating, movie.scores)
            : null,
      };
    })
    .sort(byLoggedDateDesc);
}

function byLoggedDateDesc(a: ReviewWithMovie, b: ReviewWithMovie): number {
  return (b.review.loggedDate ?? "").localeCompare(a.review.loggedDate ?? "");
}

/** Wipe all stored reviews and cached movies - a full reset. */
export async function clearAllData(): Promise<void> {
  await Promise.all([reviewsRepo.clear(), moviesRepo.clear()]);
}

/** Import parsed reviews, merging with anything already stored. */
export async function importReviews(
  parsed: UserReview[]
): Promise<{ imported: number; total: number }> {
  const existing = await reviewsRepo.list();
  const merged = mergeReviews([existing, parsed]);
  await reviewsRepo.bulkPut(merged);
  return { imported: parsed.length, total: merged.length };
}

export interface ResolveProgress {
  matched: number;
  unmatched: number;
  remaining: number;
}

/**
 * Resolve a batch of `pending` reviews against OMDB by title+year, caching the
 * matched movie. Batched so the UI can show progress and we stay polite to the
 * free-tier rate limit (1,000 requests/day).
 */
export async function resolvePending(limit: number): Promise<ResolveProgress> {
  const reviews = await reviewsRepo.list();
  const pending = reviews.filter((r) => r.status === "pending");
  const batch = pending.slice(0, limit);

  let matched = 0;
  let unmatched = 0;

  for (const review of batch) {
    try {
      const movie = await fetchByTitle(review.title, review.year || undefined);
      if (movie) {
        await moviesRepo.put(movie);
        review.imdbId = movie.imdbId;
        review.status = "matched";
        matched++;
      } else {
        // OMDB explicitly had no match for this title+year.
        review.status = "unmatched";
        unmatched++;
      }
    } catch (err) {
      // A missing key, exhausted quota or transport failure is not specific to
      // this film - abort the batch so the UI can surface the real reason
      // rather than silently marking everything "unmatched".
      if (err instanceof OmdbError) throw err;
      review.status = "unmatched";
      unmatched++;
    }
    await reviewsRepo.put(review);
  }

  return { matched, unmatched, remaining: pending.length - batch.length };
}

export interface RefreshProgress {
  refreshed: number;
  total: number;
  nextOffset: number;
  done: boolean;
}

/**
 * Re-fetch a window of cached movies from OMDb to pick up changed scores.
 * Paged via `offset` (the movie list order is stable) so the UI can loop and
 * show progress without one giant long-running request.
 */
export async function refreshScores(
  offset: number,
  limit: number
): Promise<RefreshProgress> {
  const movies = await moviesRepo.list();
  const total = movies.length;
  const batch = movies.slice(offset, offset + limit);

  let refreshed = 0;
  for (const movie of batch) {
    try {
      const fresh = await fetchById(movie.imdbId);
      if (fresh) {
        await moviesRepo.put(fresh);
        refreshed++;
      }
    } catch (err) {
      // Config/quota/transport failure isn't film-specific - abort the run.
      if (err instanceof OmdbError) throw err;
    }
  }

  const nextOffset = offset + batch.length;
  return { refreshed, total, nextOffset, done: nextOffset >= total };
}

export interface ProfileStats {
  total: number;
  rated: number;
  matched: number;
  pending: number;
  averageStars: number | null;
  /** Mean signed gap (your score - crowd) across comparable films, 0-100. */
  averageDelta: number | null;
  mostContrarian: ReviewWithMovie | null;
}

/** Summary stats for the profile/home header. */
export function computeStats(items: ReviewWithMovie[]): ProfileStats {
  const rated = items.filter((i) => i.review.rating !== undefined);
  const matched = items.filter((i) => i.review.status === "matched");
  const pending = items.filter((i) => i.review.status === "pending");
  const comparable = items.filter((i) => i.comparison !== null);

  const averageStars =
    rated.length === 0
      ? null
      : rated.reduce((sum, i) => sum + (i.review.rating ?? 0), 0) /
        rated.length;

  const averageDelta =
    comparable.length === 0
      ? null
      : Math.round(
          comparable.reduce((sum, i) => sum + (i.comparison?.delta ?? 0), 0) /
            comparable.length
        );

  const mostContrarian =
    comparable.length === 0
      ? null
      : comparable.reduce((max, i) =>
          Math.abs(i.comparison!.delta) > Math.abs(max.comparison!.delta)
            ? i
            : max
        );

  return {
    total: items.length,
    rated: rated.length,
    matched: matched.length,
    pending: pending.length,
    averageStars,
    averageDelta,
    mostContrarian,
  };
}

/** Convenience re-export so UI can render your score on the 0-100 scale. */
export { starsToScore };
