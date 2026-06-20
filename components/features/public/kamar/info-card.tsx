"use client"

import * as React from "react"
import { ShieldAlert } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { formatDaysAgo, formatRupiah } from "@/lib/format"
import type { KamarWithKos } from "@/lib/queries/kamar"
import { cn } from "@/lib/utils"

const STATUS_LABEL: Record<string, { label: string; variant: "default" | "destructive" | "secondary" | "outline" }> = {
  tersedia: { label: "Tersedia", variant: "default" },
  tidak_tersedia: { label: "Tidak Tersedia", variant: "destructive" },
}

function InfoCardContent({ kamar }: { kamar: KamarWithKos }) {
  const statusConfig = STATUS_LABEL[kamar.status] ?? { label: kamar.status, variant: "outline" as const }
  const waNumber = kamar.kos.wa_pemilik.replace(/[^0-9]/g, "")
  const waText = encodeURIComponent(
    `Halo, saya tertarik dengan kamar "${kamar.nama_kamar}" di ${kamar.kos.nama_kos}. Apakah masih tersedia?`
  )
  const waLink = `https://wa.me/${waNumber}?text=${waText}`
  const isUnavailable = kamar.status === "tidak_tersedia"

  return (
    <>
      {isUnavailable ? (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" />
          <div className="text-sm">
            <p className="font-medium">Kamar tidak tersedia</p>
            <p className="mt-1 text-amber-700">
              Kamar ini sedang tidak tersedia untuk disewa. Silakan cek kamar lain atau hubungi pemilik untuk informasi lebih lanjut.
            </p>
          </div>
        </div>
      ) : null}

      <dl className="space-y-4">
        <div>
          <dt className="text-muted-foreground text-xs">Harga Sewa</dt>
          <dd className="text-3xl font-bold tracking-tight">
            {formatRupiah(kamar.harga)}
            <span className="text-muted-foreground text-base font-normal">
              {" "}/ bulan
            </span>
          </dd>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
        </div>

        <div className="text-muted-foreground text-xs">
          Diupdate {formatDaysAgo(kamar.updated_at)}
        </div>
      </dl>

      <Button
        className="mt-4 w-full"
        size="lg"
        disabled={isUnavailable}
        asChild={!isUnavailable}
      >
        {isUnavailable ? (
          "Tanya Ketersediaan"
        ) : (
          <a href={waLink} target="_blank" rel="noreferrer">
            Chat via WhatsApp
          </a>
        )}
      </Button>
    </>
  )
}

export function InfoCardDesktop({ kamar }: { kamar: KamarWithKos }) {
  return (
    <div className="sticky top-24 hidden lg:block">
      <Card>
        <CardHeader />
        <CardContent>
          <InfoCardContent kamar={kamar} />
        </CardContent>
        <CardFooter />
      </Card>
    </div>
  )
}

export function InfoCardMobile({ kamar }: { kamar: KamarWithKos }) {
  const statusConfig = STATUS_LABEL[kamar.status] ?? { label: kamar.status, variant: "outline" as const }
  const waNumber = kamar.kos.wa_pemilik.replace(/[^0-9]/g, "")
  const waText = encodeURIComponent(
    `Halo, saya tertarik dengan kamar "${kamar.nama_kamar}" di ${kamar.kos.nama_kos}. Apakah masih tersedia?`
  )
  const waLink = `https://wa.me/${waNumber}?text=${waText}`
  const isUnavailable = kamar.status === "tidak_tersedia"

  return (
    <Sheet>
      <SheetTrigger asChild>
        <div
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 border-t bg-background p-4 lg:hidden",
            isUnavailable ? "border-amber-200" : ""
          )}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div>
              <p className="text-2xl font-bold">{formatRupiah(kamar.harga)}</p>
              <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                <Badge variant={statusConfig.variant} className="text-[10px]">
                  {statusConfig.label}
                </Badge>
                <span>&middot;</span>
                <span>Diupdate {formatDaysAgo(kamar.updated_at)}</span>
              </p>
            </div>
            <Button
              size="default"
              disabled={isUnavailable}
              asChild={!isUnavailable}
            >
              {isUnavailable ? (
                "Tanya Ketersediaan"
              ) : (
                <a href={waLink} target="_blank" rel="noreferrer">
                  Chat WA
                </a>
              )}
            </Button>
          </div>
        </div>
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-xl">
        <SheetHeader>
          <SheetTitle>Detail Sewa</SheetTitle>
        </SheetHeader>
        <div className="mt-4 px-4 pb-8">
          <InfoCardContent kamar={kamar} />
        </div>
      </SheetContent>
    </Sheet>
  )
}
