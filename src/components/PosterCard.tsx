import Image from "next/image";
import Link from "next/link";
import { RatingStars } from "./RatingStars";

interface Props {
  title: string;
  imdbId?: string;
  year?: string;
  poster?: string;
  /** The user's own star rating, shown under the poster when present. */
  rating?: number;
}

/** A Letterboxd-style poster tile. Links to the movie page when matched. */
export function PosterCard({ title, imdbId, year, poster, rating }: Props) {
  const body = (
    <div className="group">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-surface-2 ring-1 ring-border transition group-hover:ring-2 group-hover:ring-accent">
        {poster ? (
          <Image
            src={poster}
            alt={`${title} poster`}
            fill
            sizes="(max-width: 640px) 33vw, (max-width: 1024px) 20vw, 170px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center text-xs text-muted">
            {title}
          </div>
        )}
      </div>
      <div className="mt-1.5">
        <p className="truncate text-sm font-medium" title={title}>
          {title}
        </p>
        {year && <p className="text-xs text-muted">{year}</p>}
        {rating !== undefined && (
          <div className="mt-0.5">
            <RatingStars value={rating} size="sm" />
          </div>
        )}
      </div>
    </div>
  );

  return imdbId ? (
    <Link href={`/movie/${imdbId}`} className="block">
      {body}
    </Link>
  ) : (
    body
  );
}
