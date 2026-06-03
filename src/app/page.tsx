import Link from "next/link";
import {
  computeStats,
  listReviewsWithMovies,
  type ProfileStats,
} from "@/lib/reviews/service";
import { Resolver } from "@/components/Resolver";
import { RatingStars } from "@/components/RatingStars";
import {
  LibraryBrowser,
  type LibraryItem,
} from "@/components/LibraryBrowser";
import { viewerProfile } from "@/lib/rating";

// Reads JSON data on every request, so render dynamically.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const items = await listReviewsWithMovies();
  const stats = computeStats(items);

  if (items.length === 0) return <EmptyState />;

  const libraryItems: LibraryItem[] = items.map(
    ({ review, movie, comparison }) => ({
      id: review.id,
      title: movie?.title ?? review.title,
      year: movie?.year ?? review.year,
      imdbId: review.imdbId,
      poster: movie?.poster,
      rating: review.rating,
      status: review.status,
      genres: (movie?.genre ?? "")
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean),
      loggedDate: review.loggedDate,
      contrarianMagnitude: comparison ? Math.abs(comparison.delta) : null,
    })
  );

  return (
    <div className="space-y-8">
      <StatsHeader stats={stats} />

      {stats.pending > 0 && <Resolver pending={stats.pending} />}

      <section>
        <h2 className="mb-4 text-lg font-semibold">Your films</h2>
        <LibraryBrowser items={libraryItems} />
      </section>
    </div>
  );
}

function StatsHeader({ stats }: { stats: ProfileStats }) {
  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Films logged" value={String(stats.total)} />
        <Stat label="Matched" value={`${stats.matched}/${stats.total}`} />
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">
            Avg rating
          </p>
          {stats.averageStars !== null ? (
            <div className="mt-1 flex items-center gap-2">
              <RatingStars value={stats.averageStars} />
              <span className="text-sm text-muted">
                {stats.averageStars.toFixed(2)}
              </span>
            </div>
          ) : (
            <p className="mt-1 text-2xl font-semibold">-</p>
          )}
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">
            Your taste
          </p>
          <p className="mt-1 text-base font-semibold leading-snug">
            {viewerProfile(stats.averageDelta)}
          </p>
        </div>
      </div>

      {stats.mostContrarian?.movie && (
        <p className="mt-4 border-t border-border pt-4 text-sm text-muted">
          Your most contrarian take:{" "}
          <Link
            href={`/movie/${stats.mostContrarian.movie.imdbId}`}
            className="text-accent hover:underline"
          >
            {stats.mostContrarian.movie.title}
          </Link>{" "}
          - {stats.mostContrarian.comparison!.verdict.toLowerCase()}.
        </p>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mx-auto max-w-lg rounded-lg border border-border bg-surface p-8 text-center">
      <h1 className="text-2xl font-bold">Welcome to Review Critique</h1>
      <p className="mt-3 text-muted">
        Import your Letterboxd ratings to see how your taste stacks up against
        IMDb, Rotten Tomatoes, and Metacritic - or search for any film to dig
        into its scores.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/import"
          className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-background"
        >
          Import Letterboxd data
        </Link>
        <Link
          href="/search?q=dune"
          className="rounded-full border border-border px-5 py-2 text-sm font-medium hover:border-accent"
        >
          Try a search
        </Link>
      </div>
    </div>
  );
}
