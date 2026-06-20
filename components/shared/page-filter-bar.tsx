"use client"

import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

// Issue #25: PageFilterBar — toolbar filter generik untuk halaman list di
// /dashboard. Layout 1 row, justify-between: filter di kiri, search di kanan.
// Pattern: filter state di parent component (yang "use client"), toolbar
// ini cuma render UI + onChange callback.
//
// Props:
//   - tabs: daftar tab/dropdown filter. Kalau kosong / undefined, render
//     search saja (untuk halaman yang gak punya kategori).
//   - variant: "tabs" (default, horizontal tabs) atau "dropdown" (Select).
//     Dropdown cocok untuk list dengan banyak kategori.
//   - searchValue + onSearchChange: controlled search input. Parent
//     apply filter manual ke list.

export type PageFilterTab<V extends string> = {
  value: V
  label: string
  // Optional badge count (mis. "Aktif (3)").
  count?: number
}

export type PageFilterVariant = "tabs" | "dropdown"

export function PageFilterBar<V extends string>({
  tabs,
  variant = "tabs",
  value,
  onValueChange,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Cari...",
  className,
}: {
  tabs?: PageFilterTab<V>[]
  variant?: PageFilterVariant
  value: V
  onValueChange: (value: V) => void
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      {tabs && tabs.length > 0 ? (
        variant === "dropdown" ? (
          <Select
            value={value}
            onValueChange={(v) => onValueChange(v as V)}
          >
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Pilih filter" />
            </SelectTrigger>
            <SelectContent>
              {tabs.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                  {typeof t.count === "number" ? (
                    <span className="text-muted-foreground ml-2 text-xs tabular-nums">
                      ({t.count})
                    </span>
                  ) : null}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Tabs
            value={value}
            onValueChange={(v) => onValueChange(v as V)}
          >
            <TabsList
              variant="line"
              className="flex h-auto w-full flex-wrap justify-start gap-1 bg-transparent p-0"
            >
              {tabs.map((t) => (
                <TabsTrigger
                  key={t.value}
                  value={t.value}
                  className="data-[state=active]:bg-muted border"
                >
                  {t.label}
                  {typeof t.count === "number" ? (
                    <span className="text-muted-foreground text-xs tabular-nums">
                      {t.count}
                    </span>
                  ) : null}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        )
      ) : (
        <span className="hidden sm:block" />
      )}
      <div className="relative w-full sm:max-w-sm">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          type="search"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="pl-9"
        />
      </div>
    </div>
  )
}
