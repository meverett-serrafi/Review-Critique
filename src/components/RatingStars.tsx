/**
 * Render a 0-5 (half-step) star rating. A dim row of five stars sits behind a
 * green row clipped to the rating's width, so half stars render exactly.
 */
export function RatingStars({
  value,
  size = "md",
}: {
  value: number;
  size?: "sm" | "md" | "lg";
}) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  const sizeClass =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-base";

  return (
    <span
      className={`relative inline-block whitespace-nowrap leading-none ${sizeClass}`}
      aria-label={`${value} out of 5 stars`}
      title={`${value} / 5`}
    >
      <span className="text-surface-2">★★★★★</span>
      <span
        className="absolute inset-0 overflow-hidden text-accent-light"
        style={{ width: `${pct}%` }}
      >
        ★★★★★
      </span>
    </span>
  );
}
