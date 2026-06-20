import { CardGridSkeleton } from "@/components/shared/card-grid-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function KosLoading() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <CardGridSkeleton count={6} />
    </div>
  )
}
