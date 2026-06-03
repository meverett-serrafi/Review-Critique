import { PosterGridSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-6 w-40 animate-pulse rounded bg-surface-2" />
      <PosterGridSkeleton />
    </div>
  );
}
