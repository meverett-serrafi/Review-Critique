"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Uploads one or more Letterboxd CSV files to /api/import. */
export function ImportForm() {
  const router = useRouter();
  const [files, setFiles] = useState<FileList | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!files || files.length === 0) return;

    setBusy(true);
    setError(null);
    setMessage(null);

    const form = new FormData();
    for (const file of Array.from(files)) form.append("files", file);

    try {
      const res = await fetch("/api/import", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Import failed.");
      setMessage(
        `Imported ${data.imported} entries - ${data.total} films in your library.`
      );
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-lg border border-border bg-surface p-5"
    >
      <label className="block text-sm font-medium">
        Letterboxd CSV files
        <input
          type="file"
          accept=".csv"
          multiple
          onChange={(e) => setFiles(e.target.files)}
          className="mt-2 block w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-surface-2 file:px-4 file:py-2 file:text-sm file:text-foreground hover:file:bg-border"
        />
      </label>
      <p className="mt-2 text-xs text-muted">
        Upload <code>ratings.csv</code>, <code>reviews.csv</code>, and/or{" "}
        <code>diary.csv</code> from your Letterboxd export.
      </p>

      <button
        type="submit"
        disabled={busy || !files?.length}
        className="mt-4 rounded-full bg-accent px-5 py-2 text-sm font-medium text-background disabled:opacity-50"
      >
        {busy ? "Importing…" : "Import"}
      </button>

      {message && <p className="mt-3 text-sm text-accent">{message}</p>}
      {error && <p className="mt-3 text-sm text-warn">{error}</p>}
    </form>
  );
}
