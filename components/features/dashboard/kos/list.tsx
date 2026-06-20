"use client"

import * as React from "react"

import { Building2 } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { PageFilterBar, type PageFilterTab } from "@/components/shared/page-filter-bar"
import { KosCard } from "@/components/features/dashboard/kos"
import type { KosDetail, KosTipe } from "@/lib/queries/kos"

type TipeFilter = "all" | KosTipe

const TABS: PageFilterTab<TipeFilter>[] = [
  { value: "all", label: "Semua" },
  { value: "putra", label: "Putra" },
  { value: "putri", label: "Putri" },
  { value: "campur", label: "Campur" },
]

// Search fields: nama_kos, kota, alamat, nama_pemilik.
function matchesSearch(k: KosDetail, q: string): boolean {
  if (!q) return true
  const needle = q.toLowerCase()
  return (
    k.nama_kos.toLowerCase().includes(needle) ||
    k.kota.toLowerCase().includes(needle) ||
    k.alamat.toLowerCase().includes(needle) ||
    k.nama_pemilik.toLowerCase().includes(needle)
  )
}

export function KosList({ initialData }: { initialData: KosDetail[] }) {
  const [tipeFilter, setTipeFilter] = React.useState<TipeFilter>("all")
  const [search, setSearch] = React.useState("")

  const counts = React.useMemo(
    () => ({
      all: initialData.length,
      putra: initialData.filter((k) => k.tipe === "putra").length,
      putri: initialData.filter((k) => k.tipe === "putri").length,
      campur: initialData.filter((k) => k.tipe === "campur").length,
    }),
    [initialData]
  )

  const tabsWithCount: PageFilterTab<TipeFilter>[] = TABS.map((t) => ({
    ...t,
    count: counts[t.value],
  }))

  const filtered = React.useMemo(() => {
    return initialData.filter((k) => {
      if (tipeFilter !== "all" && k.tipe !== tipeFilter) return false
      return matchesSearch(k, search)
    })
  }, [initialData, tipeFilter, search])

  return (
    <div className="flex flex-col gap-6">
      <PageFilterBar
        variant="dropdown"
        tabs={tabsWithCount}
        value={tipeFilter}
        onValueChange={setTipeFilter}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama kos, kota, atau alamat..."
      />

      {filtered.length === 0 ? (
        <Empty variant="outline">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Building2 />
            </EmptyMedia>
            <EmptyTitle>
              {initialData.length === 0 ? "Belum ada kos" : "Tidak ada data"}
            </EmptyTitle>
            <EmptyDescription>
              {initialData.length === 0
                ? "Daftarkan kos pertama Anda untuk mulai menerima pemesanan."
                : "Coba ubah filter atau kata kunci pencarian."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((kos) => (
            <KosCard key={kos.id} kos={kos} />
          ))}
        </div>
      )}
    </div>
  )
}
