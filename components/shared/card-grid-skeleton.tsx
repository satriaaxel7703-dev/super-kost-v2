import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function CardGridSkeleton({
  count = 6,
  cols = "sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4",
  headerLines = 2,
  bodyLines = 2,
}: {
  count?: number
  cols?: string
  headerLines?: number
  bodyLines?: number
}) {
  return (
    <div className={`grid gap-4 ${cols}`}>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i}>
          <Skeleton className="aspect-video w-full -mt-(--card-spacing)" />
          <CardHeader className="space-y-2">
            {Array.from({ length: headerLines }).map((_, j) => (
              <Skeleton key={j} className="h-5 w-3/4" />
            ))}
          </CardHeader>
          <CardContent className="space-y-2">
            {Array.from({ length: bodyLines }).map((_, j) => (
              <Skeleton key={j} className="h-4 w-2/3" />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
