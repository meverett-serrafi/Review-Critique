import Link from "next/link";
import Image from "next/image";
import { listReviewsWithMovies, type ReviewWithMovie } from "@/lib/reviews/service";
import {
  computeInsights,
  type GroupStat,
  type Insights,
} from "@/lib/reviews/insights";
import { RatingStars } from "@/components/RatingStars";

export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const items = await listReviewsWithMovies();
  const insights = computeInsights(items);

  if (insights.comparableCount === 0) {
    return (
      <p className="text-muted">
        Import and match some films first - insights compare your ratings to the
        critics, so there&apos;s nothing to chart yet.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Your taste, by the numbers</h1>

      <AgreementCard insights={insights} />

      <div className="grid gap-6 md:grid-cols-2">
        <HistogramCard insights={insights} />
        <CriticsVsAudienceCard insights={insights} />
      </div>

      <GroupCard
        title="Where you differ by genre"
        subtitle="Average gap from the crowd (films you rated, 3+ per genre)"
        rows={insights.byGenre}
      />

      <GroupCard
        title="By decade"
        subtitle="Average gap from the crowd"
        rows={insights.byDecade}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <FilmList
          title="Your hottest takes"
          subtitle="Biggest gaps from the consensus"
          films={insights.biggestDisagreements}
        />
        <FilmList
          title="Right with everyone"
          subtitle="Where you and the crowd agree most"
          films={insights.biggestAgreements}
        />
      </div>
    </div>
  );
}

function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-border bg-surface p-5 ${className}`}>
      {children}
    </section>
  );
}

function CardHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h2 className="font-semibold">{title}</h2>
      {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
    </div>
  );
}

function AgreementCard({ insights }: { insights: Insights }) {
  const { aligned, higher, lower } = insights.agreement;
  const total = aligned + higher + lower || 1;
  const segments = [
    { label: "In step", value: aligned, color: "var(--muted)" },
    { label: "You rate higher", value: higher, color: "var(--accent-light)" },
    { label: "You rate lower", value: lower, color: "var(--accent-dark)" },
  ];

  return (
    <Card>
      <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Films rated" value={String(insights.ratedCount)} />
        <Stat label="Compared" value={String(insights.comparableCount)} />
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">Avg rating</p>
          {insights.averageStars !== null && (
            <div className="mt-1 flex items-center gap-2">
              <RatingStars value={insights.averageStars} />
              <span className="text-sm text-muted">
                {insights.averageStars.toFixed(2)}
              </span>
            </div>
          )}
        </div>
        <Stat
          label="You rate higher"
          value={`${Math.round((higher / total) * 100)}%`}
        />
      </div>

      <div className="flex h-3 w-full overflow-hidden rounded-full">
        {segments.map((s) => (
          <div
            key={s.label}
            style={{ width: `${(s.value / total) * 100}%`, backgroundColor: s.color }}
            title={`${s.label}: ${s.value}`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        {segments.map((s) => (
          <span key={s.label} className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            {s.label} <span className="text-muted">({s.value})</span>
          </span>
        ))}
      </div>
    </Card>
  );
}

function HistogramCard({ insights }: { insights: Insights }) {
  const max = Math.max(...insights.ratingHistogram.map((b) => b.count), 1);
  return (
    <Card>
      <CardHeader title="How you rate" subtitle="Distribution of your stars" />
      <div className="flex h-40 gap-1">
        {insights.ratingHistogram.map((b) => (
          <div
            key={b.stars}
            className="flex h-full flex-1 flex-col items-center justify-end gap-1"
          >
            <span className="text-[10px] text-muted">{b.count || ""}</span>
            <div
              className="w-full rounded-t bg-accent"
              style={{ height: `${(b.count / max) * 85}%`, minHeight: b.count ? 4 : 0 }}
              title={`${b.stars}★: ${b.count}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1 text-[10px] text-muted">
        {insights.ratingHistogram.map((b) => (
          <span key={b.stars} className="flex-1 text-center">
            {b.stars % 1 === 0 ? b.stars : ""}
          </span>
        ))}
      </div>
    </Card>
  );
}

function CriticsVsAudienceCard({ insights }: { insights: Insights }) {
  const c = insights.closerTo;
  return (
    <Card>
      <CardHeader
        title="Critics or audiences?"
        subtitle="Lower gap = closer to that group"
      />
      {c ? (
        <div className="space-y-3">
          <GapRow label="Audiences (IMDb)" gap={c.audienceGap} />
          <GapRow label="Critics (RT · Metacritic)" gap={c.criticGap} />
          <p className="pt-2 text-sm font-medium text-accent-light">{c.verdict}.</p>
        </div>
      ) : (
        <p className="text-sm text-muted">Not enough data yet.</p>
      )}
    </Card>
  );
}

function GapRow({ label, gap }: { label: string; gap: number | null }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-muted">{gap === null ? "-" : `${gap} avg gap`}</span>
      </div>
      <div className="mt-1 h-2 w-full rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${gap === null ? 0 : Math.min(100, gap)}%` }}
        />
      </div>
    </div>
  );
}

function GroupCard({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle: string;
  rows: GroupStat[];
}) {
  if (rows.length === 0) return null;
  const max = Math.max(...rows.map((r) => Math.abs(r.averageDelta)), 1);
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      <div className="space-y-2">
        {rows.map((r) => {
          const positive = r.averageDelta >= 0;
          const width = (Math.abs(r.averageDelta) / max) * 50; // half-width track
          return (
            <div key={r.key} className="flex items-center gap-3 text-sm">
              <span className="w-28 shrink-0 truncate" title={r.key}>
                {r.key}
              </span>
              <div className="relative h-4 flex-1 rounded bg-surface-2">
                <div className="absolute left-1/2 top-0 h-full w-px bg-border" />
                <div
                  className="absolute top-0 h-full rounded"
                  style={{
                    width: `${width}%`,
                    left: positive ? "50%" : `${50 - width}%`,
                    backgroundColor: positive
                      ? "var(--accent-light)"
                      : "var(--accent-dark)",
                  }}
                />
              </div>
              <span
                className="w-12 shrink-0 text-right tabular-nums"
                style={{
                  color: positive ? "var(--accent-light)" : "var(--accent-dark)",
                }}
              >
                {positive ? "+" : ""}
                {r.averageDelta}
              </span>
              <span className="w-8 shrink-0 text-right text-xs text-muted">
                {r.count}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function FilmList({
  title,
  subtitle,
  films,
}: {
  title: string;
  subtitle: string;
  films: ReviewWithMovie[];
}) {
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      <ul className="space-y-3">
        {films.map(({ review, movie, comparison }) => (
          <li key={review.id} className="flex items-center gap-3">
            <Link
              href={movie ? `/movie/${movie.imdbId}` : "#"}
              className="relative h-14 w-10 shrink-0 overflow-hidden rounded bg-surface-2"
            >
              {movie?.poster && (
                <Image
                  src={movie.poster}
                  alt={movie.title}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              )}
            </Link>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {movie?.title ?? review.title}
              </p>
              {review.rating !== undefined && (
                <RatingStars value={review.rating} size="sm" />
              )}
            </div>
            {comparison && (
              <span className="shrink-0 text-xs text-muted">
                {comparison.verdict.replace(/^(You(')?re? ?)/i, "")}
              </span>
            )}
          </li>
        ))}
      </ul>
    </Card>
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
