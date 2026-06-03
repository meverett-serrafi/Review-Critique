# Review Critique

A personal movie app: browse films Letterboxd-style, see how IMDb, Rotten
Tomatoes, and Metacritic scored them, and find out **how contrarian your own
ratings are** versus the crowd.

## Features

- **Browse & search** films with posters (OMDb).
- **Aggregated scores** — IMDb, Rotten Tomatoes, and Metacritic in one view.
- **Letterboxd import** — Letterboxd has no public API, so you upload your CSV
  export; the app parses your ratings, reviews, and diary.
- **Compare view** — your star rating plotted against the public consensus,
  with a signed "points vs the crowd" delta and a verdict.

## Production Link
**If you do not want to set up:**
review-critique.vercel.app

## Setup

1. **Install dependencies** (Node 18+):

   ```bash
   npm install
   ```

2. **Add an OMDb API key.** Request a free one (1,000 requests/day) at
   <https://www.omdbapi.com/apikey.aspx>, then:

   ```bash
   cp .env.local.example .env.local
   # edit .env.local and set OMDB_API_KEY=...
   ```

3. **Run it:**

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>.

## Importing your Letterboxd data

1. Go to [Letterboxd → Settings → Data](https://letterboxd.com/settings/data/)
   and click **Export your data**.
2. Unzip the download.
3. In the app, open **Import** and upload `ratings.csv`, `reviews.csv`, and/or
   `diary.csv`.
4. Click **Match films to the movie database** — this looks each film up on
   OMDb in batches to pull posters and scores. (Stays within the free daily
   request limit; you can run it again later to finish a large library.)

## Architecture

```
src/
  app/                      Next.js App Router pages + API routes
    page.tsx                Home / browse (your library + stats)
    search/                 Title search
    movie/[id]/             Film detail + compare view
    import/                 Letterboxd CSV import
    api/import, api/resolve Upload + batched OMDb matching
  components/               Presentational + small client components
  lib/
    domain/types.ts         Core types (Movie, UserReview, AggregateScores)
    rating.ts               Score normalization + contrarian math
    omdb/client.ts          Typed OMDb client (details, search, score parsing)
    letterboxd/parse.ts     CSV parsing + merge
    reviews/service.ts      Business logic joining reviews + movies
    storage/                Pluggable data store
      repository.ts         DocStore interface
      json-store.ts         JSON-file implementation (current)
      index.ts              Backend selection + typed repos
```

### Storage: JSON now, DynamoDB later

All persistence goes through the `DocStore` interface, modeled to map cleanly
onto DynamoDB (`collection` → partition key, `id` → sort key, value → item
attributes). Today it's backed by JSON files under `data/`. To move to DynamoDB,
add a `DynamoStore implements DocStore` and switch on an env var in
`src/lib/storage/index.ts` — nothing outside the `storage` folder changes.

Your data in `data/*.json` is git-ignored and stays local.
