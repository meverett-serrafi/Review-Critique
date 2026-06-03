"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Deletes all imported reviews + cached movies, behind a two-step confirm. */
export function ClearDataButton() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function clearAll() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/clear", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to clear data.");
      setConfirming(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-warn/40 bg-surface p-4">
      <p className="font-medium text-warn">Danger zone</p>
      <p className="mt-1 text-sm text-muted">
        Permanently delete all imported reviews and cached movie data. This can&apos;t
        be undone.
      </p>

      {confirming ? (
        <div className="mt-3 flex items-center gap-3">
          <span className="text-sm">Delete everything?</span>
          <button
            onClick={clearAll}
            disabled={busy}
            className="rounded-full bg-warn px-4 py-1.5 text-sm font-medium text-background disabled:opacity-50"
          >
            {busy ? "Clearing…" : "Yes, clear it all"}
          </button>
          <button
            onClick={() => setConfirming(false)}
            disabled={busy}
            className="rounded-full border border-border px-4 py-1.5 text-sm hover:border-muted"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="mt-3 rounded-full border border-warn/60 px-4 py-1.5 text-sm font-medium text-warn hover:bg-warn/10"
        >
          Clear all data
        </button>
      )}

      {error && <p className="mt-3 text-sm text-warn">{error}</p>}
    </div>
  );
}
