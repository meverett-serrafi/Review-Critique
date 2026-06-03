"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Loops /api/refresh to re-pull cached movie scores from OMDb, with progress. */
export function RefreshScoresButton({ total }: { total: number }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setError(null);
    setDone(0);
    let offset = 0;
    try {
      for (;;) {
        const res = await fetch("/api/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offset, limit: 15 }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to refresh scores.");
        offset = data.nextOffset;
        setDone(offset);
        if (data.done) break;
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setRunning(false);
    }
  }

  if (total <= 0) return null;
  const pct = Math.min(100, Math.round((done / total) * 100));

  return (
    <div>
      <button
        onClick={run}
        disabled={running}
        className="rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent disabled:opacity-50"
      >
        {running ? `Refreshing… ${done}/${total}` : "Refresh scores"}
      </button>
      {running && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
          <div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} />
        </div>
      )}
      {error && <p className="mt-2 text-sm text-warn">{error}</p>}
    </div>
  );
}
