"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Drives the batched OMDB matching loop. Repeatedly POSTs /api/resolve until no
 * pending reviews remain, showing progress, then refreshes the server data.
 */
export function Resolver({
  pending,
  label = "Match films to the movie database",
}: {
  pending: number;
  label?: string;
}) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [processed, setProcessed] = useState(0);
  const [matched, setMatched] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setError(null);
    setProcessed(0);
    setMatched(0);

    let processedCount = 0;
    let matchedCount = 0;

    try {
      // Keep requesting batches until the server reports nothing pending.
      for (;;) {
        const res = await fetch("/api/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ limit: 15 }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to match films.");

        const handled = data.matched + data.unmatched;
        processedCount += handled;
        matchedCount += data.matched;
        setProcessed(processedCount);
        setMatched(matchedCount);

        if (data.remaining <= 0 || handled === 0) break;
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setRunning(false);
    }
  }

  if (pending <= 0) return null;

  const pct = Math.min(100, Math.round((processed / pending) * 100));

  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-medium">{pending} films awaiting a match</p>
          <p className="text-sm text-muted">
            Looks each one up on OMDb to pull posters and scores.
          </p>
        </div>
        <button
          onClick={run}
          disabled={running}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-background disabled:opacity-50"
        >
          {running ? "Matching…" : label}
        </button>
      </div>

      {(running || processed > 0) && (
        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-muted">
            {matched} matched · {processed} of {pending} processed
          </p>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-warn">{error}</p>}
    </div>
  );
}
