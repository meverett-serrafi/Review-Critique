/** A single labelled score chip (e.g. "IMDb 85"). Renders nothing if absent. */
export function ScoreBadge({
  label,
  score,
  suffix = "",
  color = "var(--foreground)",
}: {
  label: string;
  score?: number;
  suffix?: string;
  color?: string;
}) {
  return (
    <div className="flex min-w-14 flex-col items-center rounded-md bg-surface-2 px-3 py-2">
      <span className="text-lg font-semibold tabular-nums" style={{ color }}>
        {score === undefined ? "-" : `${score}${suffix}`}
      </span>
      <span className="text-[10px] uppercase tracking-wide text-muted">
        {label}
      </span>
    </div>
  );
}
