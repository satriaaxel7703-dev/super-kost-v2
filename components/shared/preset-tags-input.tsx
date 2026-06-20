"use client"

import * as React from "react"
import { Plus, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Toggle } from "@/components/ui/toggle"
import type { FacilityPreset } from "@/lib/facilities"

type PresetTagsInputProps = {
  id: string
  label: string
  preset: readonly FacilityPreset[]
  items: string[]
  setItems: (next: string[]) => void
  placeholder?: string
  customPlaceholder?: string
}

export function PresetTagsInput({
  id,
  label,
  preset,
  items,
  setItems,
  placeholder,
  customPlaceholder,
}: PresetTagsInputProps) {
  const [draft, setDraft] = React.useState("")

  const isSelected = (value: string) => items.includes(value)

  const toggle = (value: string) => {
    setItems(
      isSelected(value)
        ? items.filter((i) => i !== value)
        : [...items, value]
    )
  }

  const addCustom = () => {
    const value = draft.trim()
    if (!value || items.includes(value)) {
      setDraft("")
      return
    }
    setItems([...items, value])
    setDraft("")
  }

  const customItems = items.filter(
    (item) => !preset.some((p) => p.label === item)
  )

  const grouped = React.useMemo(() => {
    const map = new Map<string, FacilityPreset[]>()
    for (const p of preset) {
      const list = map.get(p.category) ?? []
      list.push(p)
      map.set(p.category, list)
    }
    return Array.from(map.entries())
  }, [preset])

  return (
    <div className="space-y-4">
      <Label>{label}</Label>

      <div className="space-y-3">
        {grouped.map(([category, presets]) => (
          <div key={category} className="space-y-1.5">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {category}
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((p) => {
                const Icon = p.icon
                const active = isSelected(p.label)
                return (
                  <Toggle
                    key={p.label}
                    type="button"
                    pressed={active}
                    onPressedChange={() => toggle(p.label)}
                    variant="outline"
                    size="sm"
                    aria-label={p.label}
                    className="gap-1.5"
                  >
                    <Icon className="size-3.5" />
                    {p.label}
                  </Toggle>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor={id} className="text-muted-foreground text-xs">
          Tambah {label.toLowerCase()} lain
        </Label>
        <div className="flex gap-2">
          <Input
            id={id}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                addCustom()
              }
            }}
            placeholder={
              customPlaceholder ??
              placeholder ??
              `Tambahkan ${label.toLowerCase()}`
            }
          />
          <Button type="button" variant="outline" onClick={addCustom}>
            <Plus />
            Tambah
          </Button>
        </div>
        {customItems.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {customItems.map((item) => (
              <Badge key={item} variant="secondary" className="gap-1 pr-1">
                {item}
                <button
                  type="button"
                  aria-label={`Hapus ${item}`}
                  onClick={() => setItems(items.filter((i) => i !== item))}
                  className="hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
