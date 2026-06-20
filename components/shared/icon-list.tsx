"use client"

import { Tag, type LucideIcon } from "lucide-react"

import { getFacilityIcon } from "@/lib/facilities"

export function IconList({
  items,
  empty,
}: {
  items: string[]
  empty: string
}) {
  if (items.length === 0) {
    return <p className="text-muted-foreground text-sm">{empty}</p>
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-3">
      {items.map((item) => {
        const Icon: LucideIcon = getFacilityIcon(item)
        return (
          <div key={item} className="flex items-center gap-2 min-w-0">
            <Icon className="text-muted-foreground size-5 shrink-0" />
            <span className="truncate text-base">{item}</span>
          </div>
        )
      })}
    </div>
  )
}
