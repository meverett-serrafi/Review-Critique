import { search } from "@/lib/omdb/client";
import { OmdbError } from "@/lib/omdb/client";
import { PosterGrid } from "@/components/PosterGrid";
import { PosterCard } from "@/components/PosterCard";
import { SearchBar } from "@/components/SearchBar";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  let results: Awaited<ReturnType<typeof search>>["results"] = [];
  let total = 0;
  let error: string | null = null;

  if (query) {
    try {
      const data = await search(query);
      results = data.results;
      total = data.total;
    } catch (e) {
      error =
        e instanceof OmdbError ? e.message : "Search failed. Please try again.";
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-3 text-lg font-semibold">Search films</h1>
        <SearchBar initialQuery={query} />
      </div>

      {error && <p className="text-sm text-warn">{error}</p>}

      {!error && query && (
        <p className="text-sm text-muted">
          {total > 0
            ? `${total} result${total === 1 ? "" : "s"} for “${query}”`
            : `No results for “${query}”.`}
        </p>
      )}

      {results.length > 0 && (
        <PosterGrid>
          {results.map((r) => (
            <PosterCard
              key={r.imdbId}
              imdbId={r.imdbId}
              title={r.title}
              year={r.year}
              poster={r.poster}
            />
          ))}
        </PosterGrid>
      )}

      {!query && (
        <p className="text-sm text-muted">
          Type a film title above to search the OMDb database.
        </p>
      )}
    </div>
  );
}
