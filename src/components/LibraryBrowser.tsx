"use client";

import { useMemo, useState } from "react";
import { PosterGrid } from "./PosterGrid";
import { PosterCard } from "./PosterCard";

/** A flattened, serializable view of a review+movie for client rendering. */
export interface LibraryItem {
  id: string;
  title: string;
  year: string;
  imdbId?: string;
  poster?: string;
  rating?: number;
  status: "pending" | "matched" | "unmatched";
  genres: string[];
  loggedDate?: string;
  /** |your score - crowd|, or null if not comparable. Drives the contrarian sort. */
  contrarianMagnitude: number | null;
}

type SortKey = "recent" | "rating" | "contrarian" | "title" | "year";
type StatusFilter = "all" | "matched" | "unmatched";

const SORTS: Record<SortKey, (a: LibraryItem, b: LibraryItem) => number> = {
  recent: (a, b) => (b.loggedDate ?? "").localeCompare(a.loggedDate ?? ""),
  rating: (a, b) => (b.rating ?? -1) - (a.rating ?? -1),
  contrarian: (a, b) => (b.contrarianMagnitude ?? -1) - (a.contrarianMagnitude ?? -1),
  title: (a, b) => a.title.localeCompare(b.title),
  year: (a, b) => (b.year ?? "").localeCompare(a.year ?? ""),
};

const SORT_LABELS: Record<SortKey, string> = {
  recent: "Recently logged",
  rating: "Your rating",
  contrarian: "Most contrarian",
  title: "Title (A-Z)",
  year: "Year (newest)",
};

export function LibraryBrowser({ items }: { items: LibraryItem[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("recent");
  const [genre, setGenre] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("all");

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) for (const g of item.genres) set.add(g);
    return [...set].sort();
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = items.filter((i) => {
      if (q && !i.title.toLowerCase().includes(q)) return false;
      if (genre !== "all" && !i.genres.includes(genre)) return false;
      if (status === "matched" && i.status !== "matched") return false;
      if (status === "unmatched" && i.status === "matched") return false;
      return true;
    });
    return filtered.sort(SORTS[sort]);
  }, [items, query, sort, genre, status]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter your films…"
          className="grow rounded-full border border-border bg-surface px-4 py-1.5 text-sm placeholder:text-muted focus:border-accent focus:outline-none"
        />
        <Select value={sort} onChange={(v) => setSort(v as SortKey)}>
          {Object.entries(SORT_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </Select>
        <Select value={genre} onChange={setGenre}>
          <option value="all">All genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(v) => setStatus(v as StatusFilter)}>
          <option value="all">All</option>
          <option value="matched">Matched</option>
          <option value="unmatched">Needs match</option>
        </Select>
      </div>

      <p className="text-sm text-muted">
        {visible.length} {visible.length === 1 ? "film" : "films"}
      </p>

      {visible.length > 0 ? (
        <PosterGrid>
          {visible.map((i) => (
            <PosterCard
              key={i.id}
              title={i.title}
              year={i.year}
              imdbId={i.imdbId}
              poster={i.poster}
              rating={i.rating}
            />
          ))}
        </PosterGrid>
      ) : (
        <p className="py-8 text-center text-muted">No films match those filters.</p>
      )}
    </div>
  );
}

function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm focus:border-accent focus:outline-none"
    >
      {children}
    </select>
  );
}
