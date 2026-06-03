// Core domain types shared across the app.

/** Aggregated public scores, all normalized to a 0-100 scale. */
export interface AggregateScores {
  imdb?: number; // IMDb x/10 -> 0-100
  rottenTomatoes?: number; // RT % -> 0-100
  metacritic?: number; // Metacritic x/100 -> 0-100
}

/** A movie as we cache it from OMDB. */
export interface Movie {
  imdbId: string;
  title: string;
  year: string;
  poster?: string; // omitted when OMDB returns "N/A"
  plot?: string;
  genre?: string;
  director?: string;
  actors?: string;
  runtime?: string;
  rated?: string;
  released?: string;
  imdbVotes?: string;
  scores: AggregateScores;
  cachedAt: string; // ISO timestamp of when we fetched it
}

/**
 * Whether a user review has been matched to a movie in the OMDB database.
 * Imports land as "pending"; resolving looks each up by title+year.
 */
export type ReviewStatus = "pending" | "matched" | "unmatched";

/** One of the user's own logged films, imported from Letterboxd. */
export interface UserReview {
  id: string; // stable slug derived from the Letterboxd URI or title+year
  title: string;
  year: string;
  rating?: number; // Letterboxd stars, 0.5 - 5 in half steps
  reviewText?: string;
  rewatch?: boolean;
  tags?: string[];
  watchedDate?: string; // when the film was watched (YYYY-MM-DD)
  loggedDate?: string; // when the entry was logged on Letterboxd
  letterboxdUri?: string;
  imdbId?: string; // set once matched to a Movie
  status: ReviewStatus;
}
