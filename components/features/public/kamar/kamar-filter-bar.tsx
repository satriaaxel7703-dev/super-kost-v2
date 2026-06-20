"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { KOTA_LIST } from "@/lib/kota"
import type { KosTipe } from "@/lib/queries/kos"

const TIPE_OPTIONS: { value: KosTipe; label: string }[] = [
  { value: "putra", label: "Putra" },
  { value: "putri", label: "Putri" },
  { value: "campur", label: "Campur" },
]

export function KamarFilterBar() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [tipe, setTipe] = useState(searchParams.get("tipe") ?? "")
  const [kota, setKota] = useState(searchParams.get("kota") ?? "")
  const [hargaMin, setHargaMin] = useState(
    searchParams.get("hargaMin") ?? ""
  )
  const [hargaMax, setHargaMax] = useState(
    searchParams.get("hargaMax") ?? ""
  )

  const apply = useCallback(() => {
    const params = new URLSearchParams()
    if (tipe) params.set("tipe", tipe)
    if (kota) params.set("kota", kota)
    if (hargaMin) params.set("hargaMin", hargaMin)
    if (hargaMax) params.set("hargaMax", hargaMax)
    const qs = params.toString()
    router.push(qs ? `/kamar?${qs}` : "/kamar")
  }, [tipe, kota, hargaMin, hargaMax, router])

  const reset = useCallback(() => {
    setTipe("")
    setKota("")
    setHargaMin("")
    setHargaMax("")
    router.push("/kamar")
  }, [router])

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <label className="text-muted-foreground text-xs font-medium">
          Tipe
        </label>
        <Select value={tipe} onValueChange={setTipe}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Semua" />
          </SelectTrigger>
          <SelectContent>
            {TIPE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <label className="text-muted-foreground text-xs font-medium">
          Kota
        </label>
        <Select value={kota} onValueChange={setKota}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Semua kota" />
          </SelectTrigger>
          <SelectContent>
            {KOTA_LIST.map((k) => (
              <SelectItem key={k} value={k}>
                {k}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <label className="text-muted-foreground text-xs font-medium">
          Harga min
        </label>
        <Input
          type="number"
          placeholder="Rp"
          value={hargaMin}
          onChange={(e) => setHargaMin(e.target.value)}
          className="w-[120px]"
        />
      </div>

      <div className="space-y-1">
        <label className="text-muted-foreground text-xs font-medium">
          Harga max
        </label>
        <Input
          type="number"
          placeholder="Rp"
          value={hargaMax}
          onChange={(e) => setHargaMax(e.target.value)}
          className="w-[120px]"
        />
      </div>

      <div className="flex gap-2">
        <Button onClick={apply}>Terapkan</Button>
        <Button variant="outline" onClick={reset}>
          Reset
        </Button>
      </div>
    </div>
  )
}
