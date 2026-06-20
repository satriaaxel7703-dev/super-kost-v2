"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Loader2 } from "lucide-react"

import {
  Building2,
  Hash,
  Landmark,
  MapPin,
  MessageCircle,
  Phone,
  User,
  UserCheck,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { IconList } from "@/components/shared/icon-list"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

import type { KosDetail } from "@/lib/queries/kos"
import { KOS_TIPE_LABEL } from "@/lib/format"

const tipeLabel = KOS_TIPE_LABEL

function Section({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </h3>
      <div className="text-sm">{children}</div>
    </div>
  )
}

const KosMapLeaflet = dynamic(
  () =>
    import("react-leaflet").then(async () => {
      const { MapContainer, TileLayer, Marker, useMap } = await import(
        "react-leaflet"
      )
      const L = (await import("leaflet")).default
      const markerIcon = L.divIcon({
        className: "custom-marker",
        html: `<div style="background:#FD593E;width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);cursor:grab"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })
      function Recenter({ lat, lng }: { lat: number; lng: number }) {
        const map = useMap()
        React.useEffect(() => {
          map.flyTo([lat, lng], Math.max(map.getZoom(), 15), { duration: 0.6 })
        }, [lat, lng, map])
        return null
      }
      const Inner = ({ lat, lng }: { lat: number; lng: number }) => (
        <MapContainer
          center={[lat, lng]}
          zoom={15}
          style={{ width: "100%", height: "100%" }}
          scrollWheelZoom={false}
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

function KosMap({
  latitude,
  longitude,
}: {
  latitude: number
  longitude: number
}) {
  return <KosMapLeaflet lat={latitude} lng={longitude} />
}

export function KosDetailSheet({
  kos,
  open,
  onOpenChange,
}: {
  kos: KosDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const hasLokasi = kos.latitude !== null && kos.longitude !== null
  const waLink = `https://wa.me/${kos.wa_pemilik.replace(/[^0-9]/g, "")}`

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-md"
      >
        <div className="bg-muted flex aspect-video w-full items-center justify-center">
          <Building2 className="text-muted-foreground size-16" />
        </div>

        <SheetHeader>
          <div className="flex items-start justify-between gap-2">
            <SheetTitle>{kos.nama_kos}</SheetTitle>
            <Badge variant="secondary">{tipeLabel[kos.tipe]}</Badge>
          </div>
          <SheetDescription className="flex items-center gap-1">
            <MapPin className="size-3" />
            {kos.kota}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-5 px-4 pb-6">
          <Section label="Alamat">
            <p className="text-foreground/90 leading-relaxed">{kos.alamat}</p>
          </Section>

          <Section label="Kontak Pemilik">
            <dl className="grid gap-1.5">
              <div className="flex items-center gap-2">
                <dt className="flex w-20 shrink-0 items-center gap-1 text-muted-foreground text-xs">
                  <User className="size-3" />
                  Nama
                </dt>
                <dd>{kos.nama_pemilik}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="flex w-20 shrink-0 items-center gap-1 text-muted-foreground text-xs">
                  <Phone className="size-3" />
                  WhatsApp
                </dt>
                <dd>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary inline-flex items-center gap-1 hover:underline"
                  >
                    {kos.wa_pemilik}
                    <MessageCircle className="size-3" />
                  </a>
                </dd>
              </div>
            </dl>
          </Section>

          <Section label="Rekening Pembayaran">
            <dl className="grid gap-1.5">
              <div className="flex items-center gap-2">
                <dt className="flex w-28 shrink-0 items-center gap-1 text-muted-foreground text-xs">
                  <Landmark className="size-3" />
                  Bank
                </dt>
                <dd>{kos.rekening_bank}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="flex w-28 shrink-0 items-center gap-1 text-muted-foreground text-xs">
                  <Hash className="size-3" />
                  No. Rekening
                </dt>
                <dd className="font-mono">{kos.nomor_rekening}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="flex w-28 shrink-0 items-center gap-1 text-muted-foreground text-xs">
                  <UserCheck className="size-3" />
                  Atas Nama
                </dt>
                <dd>{kos.atas_nama}</dd>
              </div>
            </dl>
          </Section>

          {hasLokasi ? (
            <Section label="Lokasi">
              <div className="space-y-2">
                <KosMap
                  latitude={kos.latitude as number}
                  longitude={kos.longitude as number}
                />
                <a
                  href={`https://www.google.com/maps?q=${kos.latitude},${kos.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary inline-flex items-center gap-1 hover:underline"
                >
                  <MapPin className="size-3" />
                  {kos.latitude}, {kos.longitude}
                </a>
              </div>
            </Section>
          ) : null}

          <Section label="Fasilitas Umum">
            <IconList
              items={kos.fasilitas_umum}
              empty="Belum ada fasilitas yang didaftarkan."
            />
          </Section>

          <Section label="Peraturan">
            <IconList
              items={kos.peraturan_lainnya}
              empty="Belum ada peraturan yang didaftarkan."
            />
          </Section>
        </div>
      </SheetContent>
    </Sheet>
  )
}
