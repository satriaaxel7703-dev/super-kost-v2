"use client"

import * as React from "react"
import Image from "next/image"
import { Bed, Ruler, ZapOff } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatRupiah, formatUkuran } from "@/lib/format"
import type { KamarDetail } from "@/lib/queries/kamar"

const STATUS_LABEL: Record<KamarDetail["status"], string> = {
  tersedia: "Tersedia",
  tidak_tersedia: "Tidak Tersedia",
}

export function KamarCard({ kamar }: { kamar: KamarDetail }) {
  const cover = kamar.foto_kamar[0] ?? null

  return (
    <Card className="overflow-hidden pt-0">
      <div className="bg-muted relative -mt-(--card-spacing) flex aspect-video w-full items-center justify-center">
        {cover ? (
          <Image
            src={cover}
            alt={kamar.nama_kamar}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 200px"
          />
        ) : (
          <Bed className="text-muted-foreground size-12" />
        )}
      </div>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-1">{kamar.nama_kamar}</CardTitle>
          <Badge
            variant={kamar.status === "tersedia" ? "default" : "secondary"}
          >
            {STATUS_LABEL[kamar.status]}
          </Badge>
        </div>
        <p className="text-primary text-lg font-semibold">
          {formatRupiah(kamar.harga)}
          <span className="text-muted-foreground text-xs font-normal">
            {" "}
            / bulan
          </span>
        </p>
      </CardHeader>
      <CardContent className="text-muted-foreground flex flex-col gap-1 text-sm">
        <div className="flex items-center gap-1.5">
          <Ruler className="size-3.5" />
          {formatUkuran(kamar.ukuran_panjang, kamar.ukuran_lebar)}
        </div>
        {!kamar.include_listrik ? (
          <div className="flex items-center gap-1.5">
            <ZapOff className="size-3.5" />
            Listrik tidak termasuk
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
