import { CardSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="h-7 w-64 animate-pulse rounded bg-surface-2" />
      <CardSkeleton lines={3} />
      <div className="grid gap-6 md:grid-cols-2">
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <CardSkeleton lines={6} />
    </div>
  );
}
