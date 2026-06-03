export default function Loading() {
  return (
    <div className="grid animate-pulse gap-8 md:grid-cols-[220px_1fr]">
      <div className="aspect-[2/3] w-full rounded-lg bg-surface-2" />
      <div className="space-y-4">
        <div className="h-8 w-2/3 rounded bg-surface-2" />
        <div className="h-3 w-1/2 rounded bg-surface-2" />
        <div className="h-24 w-full rounded bg-surface-2" />
        <div className="h-40 w-full rounded-lg bg-surface-2" />
      </div>
    </div>
  );
}
