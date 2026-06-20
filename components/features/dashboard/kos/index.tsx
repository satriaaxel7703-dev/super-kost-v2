"use client"

import * as React from "react"
import Link from "next/link"
import { Bed, Building2, MapPin, Pencil } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { KosDetail } from "@/lib/queries/kos"
import { KOS_TIPE_LABEL } from "@/lib/format"

import { KosDetailSheet } from "./detail-sheet"

const tipeLabel = KOS_TIPE_LABEL

export function KosCard({ kos }: { kos: KosDetail }) {
  const [open, setOpen] = React.useState(false)

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      setOpen(true)
    }
  }

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Lihat detail ${kos.nama_kos}`}
        onClick={() => setOpen(true)}
        onKeyDown={handleCardKeyDown}
        className="cursor-pointer transition"
      >
        <Card className="overflow-hidden pt-0">
          <div className="flex aspect-video w-full items-center justify-center bg-muted -mt-(--card-spacing)">
            <Building2 className="text-muted-foreground size-12" />
          </div>
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="line-clamp-1">{kos.nama_kos}</CardTitle>
              <Badge variant="secondary">{tipeLabel[kos.tipe]}</Badge>
            </div>
            <CardDescription className="flex items-center gap-1">
              <MapPin className="size-3" />
              {kos.kota}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground line-clamp-2 text-sm">
              {kos.alamat}
            </p>
          </CardContent>
          <CardFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(event) => event.stopPropagation()}
              asChild
              className="flex-1"
            >
              <Link href={`/dashboard/kos/${kos.id}`}>
                <Bed />
                Kamar
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(event) => event.stopPropagation()}
              asChild
              className="flex-1"
            >
              <Link href={`/dashboard/kos/${kos.id}/edit`}>
                <Pencil />
                Edit
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>

      <KosDetailSheet
        kos={kos}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}
