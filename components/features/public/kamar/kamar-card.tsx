import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { KOS_TIPE_LABEL, formatRupiah, formatUkuran } from "@/lib/format"
import type { PublicKamarListItem } from "@/lib/queries/kamar"

export function KamarCard({ kamar }: { kamar: PublicKamarListItem }) {
  const cover = kamar.foto_kamar[0]
  return (
    <Link
      href={`/kamar/${kamar.slug}`}
      className="block focus-visible:outline-none"
    >
      <Card className="h-full overflow-hidden pt-0 transition hover:shadow-lg">
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
          {cover ? (
            <Image
              src={cover}
              alt={kamar.nama_kamar}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground text-xs">
              Tanpa foto
            </div>
          )}
        </div>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-1 text-base">
              {kamar.nama_kamar}
            </CardTitle>
            <Badge variant="secondary">
              {KOS_TIPE_LABEL[kamar.tipe]}
            </Badge>
          </div>
          <p className="text-muted-foreground flex items-center gap-1 text-sm">
            <MapPin className="size-3" />
            {kamar.nama_kos}, {kamar.kota}
          </p>
        </CardHeader>
        <CardContent>
          <p className="text-base font-semibold">
            {formatRupiah(kamar.harga)}
            <span className="text-muted-foreground text-xs font-normal">
              {" "}/ bulan
            </span>
          </p>
          <p className="text-muted-foreground text-xs">
            {formatUkuran(kamar.ukuran_panjang, kamar.ukuran_lebar)}
            {kamar.include_listrik ? " · Listrik termasuk" : ""}
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
