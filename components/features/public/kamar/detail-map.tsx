"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Loader2, MapPin } from "lucide-react"

const DetailMapLeaflet = dynamic(
  () =>
    import("react-leaflet").then(async () => {
      const { MapContainer, TileLayer, Marker, useMap } = await import(
        "react-leaflet"
      )
      const L = (await import("leaflet")).default
      const markerIcon = L.divIcon({
        className: "custom-marker",
        html: `<div style="background:#FD593E;width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })
      function Recenter({ lat, lng }: { lat: number; lng: number }) {
        const map = useMap()
        React.useEffect(() => {
          map.setView([lat, lng], Math.max(map.getZoom(), 15))
        }, [lat, lng, map])
        return null
      }
      const Inner = ({ lat, lng }: { lat: number; lng: number }) => (
        <MapContainer
          center={[lat, lng]}
          zoom={15}
          style={{ width: "100%", height: "100%" }}
          scrollWheelZoom={false}
          dragging={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Recenter lat={lat} lng={lng} />
          <Marker position={[lat, lng]} icon={markerIcon} />
        </MapContainer>
      )
      return { default: Inner }
    }),
  {
    ssr: false,
    loading: () => (
      <div className="bg-muted flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border">
        <Loader2 className="text-muted-foreground size-6 animate-spin" />
      </div>
    ),
  }
)

export function DetailMap({
  latitude,
  longitude,
  alamat,
}: {
  latitude: number
  longitude: number
  alamat: string
}) {
  return (
    <div className="space-y-2">
      <div className="aspect-video w-full overflow-hidden rounded-xl">
        <DetailMapLeaflet lat={latitude} lng={longitude} />
      </div>
      <a
        href={`https://www.google.com/maps?q=${latitude},${longitude}`}
        target="_blank"
        rel="noreferrer"
        className="text-primary inline-flex items-center gap-1 text-sm hover:underline"
      >
        <MapPin className="size-3.5" />
        {alamat}
      </a>
    </div>
  )
}
