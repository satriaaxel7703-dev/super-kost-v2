import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function KosFormSkeleton() {
  return (
    <div className="flex flex-1 justify-center p-4 md:p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>
            <Skeleton className="h-6 w-40" />
          </CardTitle>
          <CardDescription>
            <Skeleton className="h-4 w-64" />
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-8">
          {[4, 2, 3].map((count, section) => (
            <div key={section} className="grid gap-4">
              <Skeleton className="h-4 w-32" />
              <div className="grid gap-4">
                {Array.from({ length: count }).map((_, i) => (
                  <div key={i} className="grid gap-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-9 w-full" />
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="grid gap-6">
            <Skeleton className="h-4 w-40" />
            {Array.from({ length: 2 }).map((_, block) => (
              <div key={block} className="space-y-3">
                <Skeleton className="h-4 w-32" />
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, cat) => (
                    <div key={cat} className="space-y-1.5">
                      <Skeleton className="h-3 w-20" />
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from({ length: 4 }).map((_, tag) => (
                          <Skeleton
                            key={tag}
                            className="h-7 w-24 rounded-lg"
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-9 flex-1" />
                  <Skeleton className="h-9 w-20" />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-36" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
