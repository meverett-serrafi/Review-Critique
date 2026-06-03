import type { AggregateScores, Movie } from "@/lib/domain/types";

const BASE_URL = "https://www.omdbapi.com/";

/** Thrown for any OMDB-related failure (missing key, network, bad response). */
export class OmdbError extends Error {}

function apiKey(): string {
  const key = process.env.OMDB_API_KEY;
  if (!key) {
    throw new OmdbError(
      "OMDB_API_KEY is not set. Get a free key at " +
        "https://www.omdbapi.com/apikey.aspx and add it to .env.local."
    );
  }
  return key;
}

// --- Raw OMDB response shapes ------------------------------------------------

interface OmdbRating {
  Source: string;
  Value: string;
}

interface OmdbFull {
  Title: string;
  Year: string;
  Rated?: string;
  Released?: string;
  Runtime?: string;
  Genre?: string;
  Director?: string;
  Actors?: string;
  Plot?: string;
  Poster?: string;
  Ratings?: OmdbRating[];
  Metascore?: string;
  imdbRating?: string;
  imdbVotes?: string;
  imdbID: string;
  Response: string;
  Error?: string;
}

interface OmdbSearchItem {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

interface OmdbSearchResponse {
  Search?: OmdbSearchItem[];
  totalResults?: string;
  Response: string;
  Error?: string;
}

// --- Helpers -----------------------------------------------------------------

async function call<T>(params: Record<string, string>): Promise<T> {
  const url = new URL(BASE_URL);
  url.searchParams.set("apikey", apiKey());
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new OmdbError(`OMDB request failed: HTTP ${res.status}`);
  return (await res.json()) as T;
}

function num(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function cleanText(value: string | undefined): string | undefined {
  return value && value !== "N/A" ? value : undefined;
}

/** Normalize OMDB's heterogeneous rating strings to a 0-100 scale. */
function parseScores(full: OmdbFull): AggregateScores {
  const scores: AggregateScores = {};

  const imdb = num(full.imdbRating);
  if (imdb !== undefined) scores.imdb = Math.round(imdb * 10); // x/10 -> 0-100

  for (const rating of full.Ratings ?? []) {
    if (rating.Source === "Rotten Tomatoes") {
      const pct = num(rating.Value.replace("%", ""));
      if (pct !== undefined) scores.rottenTomatoes = pct;
    } else if (rating.Source === "Metacritic") {
      const mc = num(rating.Value.split("/")[0]);
      if (mc !== undefined) scores.metacritic = mc;
    }
  }

  const metascore = num(full.Metascore);
  if (scores.metacritic === undefined && metascore !== undefined) {
    scores.metacritic = metascore;
  }

  return scores;
}

function toMovie(full: OmdbFull): Movie {
  return {
    imdbId: full.imdbID,
    title: full.Title,
    year: full.Year,
    poster: cleanText(full.Poster),
    plot: cleanText(full.Plot),
    genre: cleanText(full.Genre),
    director: cleanText(full.Director),
    actors: cleanText(full.Actors),
    runtime: cleanText(full.Runtime),
    rated: cleanText(full.Rated),
    released: cleanText(full.Released),
    imdbVotes: cleanText(full.imdbVotes),
    scores: parseScores(full),
    cachedAt: new Date().toISOString(),
  };
}

// --- Public API --------------------------------------------------------------

/** Fetch full movie details by IMDb id. Returns null if not found. */
export async function fetchById(imdbId: string): Promise<Movie | null> {
  const full = await call<OmdbFull>({ i: imdbId, plot: "full" });
  return full.Response === "True" ? toMovie(full) : null;
}

/** Fetch full movie details by exact title (and optional year). */
export async function fetchByTitle(
  title: string,
  year?: string
): Promise<Movie | null> {
  const params: Record<string, string> = { t: title, plot: "full" };
  if (year) params.y = year;
  const full = await call<OmdbFull>(params);
  return full.Response === "True" ? toMovie(full) : null;
}

export interface SearchResult {
  imdbId: string;
  title: string;
  year: string;
  poster?: string;
  type: string;
}

/** Free-text search by title; OMDB returns up to 10 results per page. */
export async function search(
  query: string,
  page = 1
): Promise<{ results: SearchResult[]; total: number }> {
  const data = await call<OmdbSearchResponse>({
    s: query,
    page: String(page),
    type: "movie",
  });
  if (data.Response !== "True" || !data.Search) {
    return { results: [], total: 0 };
  }
  return {
    results: data.Search.map((item) => ({
      imdbId: item.imdbID,
      title: item.Title,
      year: item.Year,
      poster: cleanText(item.Poster),
      type: item.Type,
    })),
    total: num(data.totalResults) ?? data.Search.length,
  };
}
