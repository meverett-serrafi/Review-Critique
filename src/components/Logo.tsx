/** The "RC" monogram - white R, green C in a rounded dark tile. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <span
      className="flex items-center justify-center rounded-lg bg-[#0f1513] font-extrabold ring-1 ring-white/10"
      style={{ width: size, height: size, fontSize: size * 0.5 }}
      aria-hidden
    >
      {/* The tile is always dark, so R must stay light in both themes. */}
      <span className="text-[#f5f7f5]">R</span>
      <span className="text-[#2be08b]">C</span>
    </span>
  );
}
