import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getMovie, getReviewForMovie } from "@/lib/reviews/service";
import { contrarian } from "@/lib/rating";
import { ComparePanel } from "@/components/ComparePanel";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovie(id);
  return {
    title: movie ? `${movie.title} (${movie.year}) · Review Critique` : "Film",
  };
}

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const movie = await getMovie(id);
  if (!movie) notFound();

  const review = await getReviewForMovie(id);
  const comparison =
    review?.rating !== undefined
      ? contrarian(review.rating, movie.scores)
      : null;

  return (
    <div className="grid gap-8 md:grid-cols-[220px_1fr]">
      <div>
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-surface-2 ring-1 ring-border">
          {movie.poster ? (
            <Image
              src={movie.poster}
              alt={`${movie.title} poster`}
              fill
              sizes="220px"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted">
              {movie.title}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <header>
          <h1 className="text-3xl font-bold">
            {movie.title}{" "}
            <span className="font-normal text-muted">{movie.year}</span>
          </h1>
          <p className="mt-1 text-sm text-muted">
            {[movie.rated, movie.runtime, movie.genre]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {movie.director && (
            <p className="mt-1 text-sm text-muted">
              Directed by {movie.director}
            </p>
          )}
        </header>

        {movie.plot && <p className="text-foreground/90">{movie.plot}</p>}

        <ComparePanel movie={movie} review={review} comparison={comparison} />

        {movie.actors && (
          <p className="text-sm text-muted">
            <span className="text-foreground">Cast:</span> {movie.actors}
          </p>
        )}
      </div>
    </div>
  );
}
