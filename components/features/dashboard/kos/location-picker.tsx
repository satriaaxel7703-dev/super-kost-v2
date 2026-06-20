"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Loader2, MapPin, Search } from "lucide-react"

import {
  useNominatim,
  useNominatimReverse,
  type NominatimResult,
} from "@/lib/hooks/use-nominatim"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const DEFAULT_CENTER = {
  latitude: -6.914744,
  longitude: 107.609810,
}

const LocationPickerLeaflet = dynamic(
  () =>
    import("./location-picker-leaflet").then((m) => m.LocationPickerLeaflet),
  {
    ssr: false,
    loading: () => (
      <div className="bg-muted flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border">
        <Loader2 className="text-muted-foreground size-6 animate-spin" />
      </div>
    ),
  }
)

export function LocationPicker({
  latitude,
  longitude,
  address,
  onChange,
  onSelectResult,
  onReverseResult,
}: {
  latitude: number | null
  longitude: number | null
  address?: string
  onChange: (lat: number, lng: number) => void
  onSelectResult?: (result: NominatimResult) => void
  onReverseResult?: (result: NominatimResult) => void
}) {
  const { results, isLoading, error } = useNominatim(address ?? "")
  const reverse = useNominatimReverse(latitude, longitude)
  const showResults = (address ?? "").trim().length >= 4 && results.length > 0

  // ADR-25: forward first reverse geocode result → parent bisa auto-fill kota
  // saat marker dipindah (drag/click di Leaflet) atau "Gunakan pusat default".
  React.useEffect(() => {
    const first = reverse.results[0]
    if (first) onReverseResult?.(first)
  }, [reverse.results, onReverseResult])

  return (
    <div className="space-y-2">
      <LocationPickerLeaflet
        latitude={latitude ?? DEFAULT_CENTER.latitude}
        longitude={longitude ?? DEFAULT_CENTER.longitude}
        onChange={onChange}
      />

      {(address ?? "").trim().length >= 4 ? (
        <div className="rounded-md border bg-background">
          {isLoading ? (
            <div className="text-muted-foreground flex items-center gap-2 p-3 text-xs">
              <Loader2 className="size-3 animate-spin" />
              Mencari koordinat dari alamat...
            </div>
          ) : error ? (
            <div className="text-destructive p-3 text-xs">
              Gagal mencari koordinat: {error}
            </div>
          ) : showResults ? (
            <ul className="divide-y">
              {results.map((result) => (
                <li key={`${result.latitude}-${result.longitude}`}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(result.latitude, result.longitude)
                      onSelectResult?.(result)
                    }}
                    className="hover:bg-muted flex w-full items-start gap-2 p-2 text-left text-xs"
                  >
                    <MapPin className="mt-0.5 size-3 shrink-0" />
                    <span className="line-clamp-2">{result.displayName}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-muted-foreground flex items-center gap-2 p-3 text-xs">
              <Search className="size-3" />
              Tidak ada hasil. Coba alamat lebih lengkap (jalan + kota).
            </div>
          )}
        </div>
      ) : null}

      <div className="text-muted-foreground flex items-center justify-between text-xs">
        <span>Klik/drag marker atau pilih hasil di atas.</span>
        {latitude !== null && longitude !== null ? (
          <Badge variant="secondary" className="font-mono">
            {latitude.toFixed(4)}, {longitude.toFixed(4)}
          </Badge>
        ) : null}
      </div>
      {latitude === null || longitude === null ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(DEFAULT_CENTER.latitude, DEFAULT_CENTER.longitude)}
          className="text-muted-foreground"
        >
          <MapPin />
          Gunakan pusat default
        </Button>
      ) : null}
    </div>
  )
}
