"use client"

import { Suspense } from "react"

import { KamarCard } from "@/components/features/public/kamar/kamar-card"
import { EmptyState } from "@/components/features/public/kamar/empty-state"
import { KamarFilterBar } from "@/components/features/public/kamar/kamar-filter-bar"
import type { PublicKamarListItem } from "@/lib/queries/kamar"

export function KamarPageClient({
  data,
}: {
  data: PublicKamarListItem[]
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">
        Cari Kamar
      </h1>

      <Suspense fallback={<div className="mb-6 h-10" />}>
        <KamarFilterBar />
      </Suspense>

      {data.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((kamar) => (
            <KamarCard key={kamar.id} kamar={kamar} />
          ))}
        </div>
      )}
    </div>
  )
}
