import { computeStats, listReviewsWithMovies } from "@/lib/reviews/service";
import { ImportForm } from "@/components/ImportForm";
import { Resolver } from "@/components/Resolver";
import { ClearDataButton } from "@/components/ClearDataButton";
import { RefreshScoresButton } from "@/components/RefreshScoresButton";

export const dynamic = "force-dynamic";

export default async function ImportPage() {
  const items = await listReviewsWithMovies();
  const stats = computeStats(items);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Import your Letterboxd data</h1>
        <p className="mt-2 text-muted">
          Letterboxd has no public API, so you bring your own data. Go to{" "}
          <a
            href="https://letterboxd.com/settings/data/"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline"
          >
            Letterboxd → Settings → Data
          </a>
          , click <strong>Export your data</strong>, unzip it, and upload the
          CSV files below.
        </p>
      </div>

      <ImportForm />

      {stats.total > 0 && (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-surface p-4 text-sm">
            <p className="font-medium">{stats.total} films in your library</p>
            <p className="text-muted">
              {stats.matched} matched · {stats.pending} awaiting a match
            </p>
          </div>
          <Resolver pending={stats.pending} />

          <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
            <p className="font-medium">Tools</p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/api/export"
                download
                className="rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent"
              >
                Download backup
              </a>
              <RefreshScoresButton total={stats.matched} />
            </div>
            <p className="text-xs text-muted">
              Backup saves all your reviews and cached movie data as JSON.
              Refreshing re-pulls the latest scores from OMDb.
            </p>
          </div>

          <ClearDataButton />
        </div>
      )}
    </div>
  );
}
