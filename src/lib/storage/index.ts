import path from "node:path";
import type { Movie, UserReview } from "@/lib/domain/types";
import type { DocStore } from "./repository";
import { JsonStore } from "./json-store";

/** Collection names == DynamoDB partition keys, if/when we migrate. */
export const COLLECTIONS = {
  reviews: "reviews",
  movies: "movies",
} as const;

let store: DocStore | null = null;

/**
 * The single place that decides which storage backend is used. To move to
 * DynamoDB, branch on an env var here (e.g. `STORAGE_BACKEND=dynamo`) and
 * return a `DynamoStore` - no caller changes required.
 */
export function getStore(): DocStore {
  if (!store) {
    const dir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
    store = new JsonStore(dir);
  }
  return store;
}

/** Typed accessor for the user's reviews. */
export const reviewsRepo = {
  get: (id: string) => getStore().get<UserReview>(COLLECTIONS.reviews, id),
  list: () => getStore().list<UserReview>(COLLECTIONS.reviews),
  put: (review: UserReview) =>
    getStore().put(COLLECTIONS.reviews, review.id, review),
  bulkPut: (reviews: UserReview[]) =>
    getStore().bulkPut(
      COLLECTIONS.reviews,
      reviews.map((review) => ({ id: review.id, item: review }))
    ),
  delete: (id: string) => getStore().delete(COLLECTIONS.reviews, id),
  clear: () => getStore().clear(COLLECTIONS.reviews),
};

/** Typed accessor for the cached OMDB movie data. */
export const moviesRepo = {
  get: (imdbId: string) => getStore().get<Movie>(COLLECTIONS.movies, imdbId),
  list: () => getStore().list<Movie>(COLLECTIONS.movies),
  put: (movie: Movie) => getStore().put(COLLECTIONS.movies, movie.imdbId, movie),
  clear: () => getStore().clear(COLLECTIONS.movies),
};
