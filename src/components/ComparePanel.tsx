import type { Movie, UserReview } from "@/lib/domain/types";
import type { Agreement, Contrarian } from "@/lib/rating";
import { RatingStars } from "./RatingStars";
import { ScoreBadge } from "./ScoreBadge";

/** Colour cue per agreement bucket - all on-palette. */
function agreementColor(agreement: Agreement): string {
  if (agreement === "aligned") return "var(--muted)";
  return agreement === "higher" ? "var(--accent-light)" : "var(--accent-dark)";
}

/**
 * Shows the public critic/audience scores and, when the user has rated the
 * film, a qualitative read on how their take compares - a verdict plus a
 * 0-100 track with both markers (no point totals).
 */
export function ComparePanel({
  movie,
  review,
  comparison,
}: {
  movie: Movie;
  review: UserReview | null;
  comparison: Contrarian | null;
}) {
  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">
        The Scores
      </h2>

      <div className="flex flex-wrap gap-3">
        <ScoreBadge label="IMDb" score={movie.scores.imdb} />
        <ScoreBadge
          label="Rotten T."
          score={movie.scores.rottenTomatoes}
          suffix="%"
        />
        <ScoreBadge label="Metacritic" score={movie.scores.metacritic} />
      </div>

      {review?.rating !== undefined ? (
        <div className="mt-6 border-t border-border pt-5">
          <p className="text-sm text-muted">Your rating</p>
          <div className="mt-1 flex items-center gap-2">
            <RatingStars value={review.rating} size="lg" />
            <span className="text-muted">({review.rating}/5)</span>
          </div>

          {comparison ? (
            <ComparisonReadout comparison={comparison} />
          ) : (
            <p className="mt-4 text-sm text-muted">
              No public scores are available to compare against.
            </p>
          )}

          {review.reviewText && (
            <blockquote className="mt-5 whitespace-pre-line border-l-2 border-accent pl-4 text-sm italic text-foreground/90">
              {review.reviewText}
            </blockquote>
          )}
        </div>
      ) : (
        <p className="mt-6 border-t border-border pt-5 text-sm text-muted">
          You haven&apos;t rated this film. Import your Letterboxd data to see
          how your take compares.
        </p>
      )}
    </section>
  );
}

function ComparisonReadout({ comparison }: { comparison: Contrarian }) {
  const { yourScore, crowdScore, agreement, verdict } = comparison;
  const color = agreementColor(agreement);

  return (
    <div className="mt-5">
      <div className="relative h-2 w-full rounded-full bg-surface-2">
        <Marker position={crowdScore} color="var(--muted)" label="crowd" />
        <Marker position={yourScore} color="var(--accent)" label="you" />
      </div>
      <p className="mt-7 text-lg font-semibold" style={{ color }}>
        {verdict}.
      </p>
    </div>
  );
}

function Marker({
  position,
  color,
  label,
}: {
  position: number;
  color: string;
  label: string;
}) {
  return (
    <div
      className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${position}%` }}
    >
      <div
        className="h-4 w-4 rounded-full border-2 border-background"
        style={{ backgroundColor: color }}
      />
      <span
        className="absolute left-1/2 mt-1 -translate-x-1/2 whitespace-nowrap text-[10px] uppercase tracking-wide"
        style={{ color }}
      >
        {label}
      </span>
    </div>
  );
}
