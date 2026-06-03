/** Shimmering placeholders shown via route `loading.tsx` files. */

export function PosterGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[2/3] w-full rounded-md bg-surface-2" />
          <div className="mt-2 h-3 w-3/4 rounded bg-surface-2" />
          <div className="mt-1 h-3 w-1/2 rounded bg-surface-2" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="animate-pulse rounded-lg border border-border bg-surface p-5">
      <div className="h-4 w-1/3 rounded bg-surface-2" />
      <div className="mt-4 space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="h-3 w-full rounded bg-surface-2" />
        ))}
      </div>
    </div>
  );
}
