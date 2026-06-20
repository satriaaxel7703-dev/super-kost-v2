import { Skeleton } from "@/components/ui/skeleton"

export default function ProfileLoading() {
  return (
    <div className="flex flex-1 items-center justify-center overflow-y-auto p-4">
      <div className="w-full max-w-lg space-y-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-64" />

        <div className="flex flex-col items-center gap-4 py-4">
          <Skeleton className="size-24 rounded-full" />
          <Skeleton className="h-4 w-32" />
        </div>

        <div className="grid gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>

        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  )
}
