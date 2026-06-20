"use client"

import "leaflet/dist/leaflet.css"
import { useEffect, useState } from "react"
import L from "leaflet"
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet"

const markerIcon = L.divIcon({
  className: "custom-marker",
  html: `<div style="background:#FD593E;width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);cursor:grab"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

// Smoothly pan/zoom map when external lat/lng (e.g. Nominatim) updates.
function MapRecenter({
  latitude,
  longitude,
}: {
  latitude: number
  longitude: number
}) {
  const map = useMap()
  useEffect(() => {
    map.flyTo([latitude, longitude], Math.max(map.getZoom(), 15), {
      duration: 0.6,
    })
  }, [latitude, longitude, map])
  return null
}

export function LocationPickerLeaflet({
  latitude,
  longitude,
  onChange,
}: {
  latitude: number
  longitude: number
  onChange: (lat: number, lng: number) => void
}) {
  const [marker, setMarker] = useState({ latitude, longitude })

  // Sync marker dengan props saat Nominatim / parent update.
  // Pattern "sync derived state from props" — React docs explicitly
  // document this as a valid use case for useEffect + setState.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMarker({ latitude, longitude })
  }, [latitude, longitude])

  return (
    <div className="bg-muted aspect-video w-full overflow-hidden rounded-xl border">
      <MapContainer
        center={[marker.latitude, marker.longitude]}
        zoom={13}
        style={{ width: "100%", height: "100%" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapRecenter latitude={marker.latitude} longitude={marker.longitude} />
        <Marker
          position={[marker.latitude, marker.longitude]}
          icon={markerIcon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const { lat, lng } = e.target.getLatLng()
              setMarker({ latitude: lat, longitude: lng })
              onChange(lat, lng)
            },
            click: (e) => {
              const { lat, lng } = e.latlng
              setMarker({ latitude: lat, longitude: lng })
              onChange(lat, lng)
            },
          }}
        />
      </MapContainer>
    </div>
  )
}
