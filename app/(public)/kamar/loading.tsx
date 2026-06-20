import { CardGridSkeleton } from "@/components/shared/card-grid-skeleton"

export default function KamarLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 h-8 w-48 animate-pulse rounded bg-muted" />
      <div className="mb-6 h-10 w-full animate-pulse rounded bg-muted" />
      <CardGridSkeleton count={6} />
    </div>
  )
}
