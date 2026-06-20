"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Terjadi Kesalahan
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Maaf, aplikasi mengalami error tak terduga.
        </p>
      </div>
      <Button onClick={reset}>Coba Lagi</Button>
    </div>
  )
}
