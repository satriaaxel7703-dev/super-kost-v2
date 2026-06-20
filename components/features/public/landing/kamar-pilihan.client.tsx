"use client"

import { motion } from "motion/react"
import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { KOS_TIPE_LABEL, formatRupiah, formatUkuran } from "@/lib/format"
import type { FeaturedKamar } from "@/lib/queries/kamar"

const card = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function KamarPilihanSectionClient({
  items,
}: {
  items: FeaturedKamar[]
}) {
  return (
    <section
      aria-labelledby="kamar-pilihan-heading"
      className="bg-background py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="mb-8 sm:mb-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="kamar-pilihan-heading"
                className="text-2xl font-bold tracking-tight sm:text-3xl"
              >
                Kamar Pilihan
              </h2>
              <p className="text-muted-foreground mt-2 text-sm sm:text-base">
                Beberapa kamar terbaru yang sedang tersedia.
              </p>
            </div>
            {/* Desktop (≥1024px): button in header, right-aligned */}
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden lg:inline-flex"
            >
              <Link href="/kamar">Lihat semua</Link>
            </Button>
          </div>
        </div>

        {/* Grid kamar */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1 } },
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((kamar) => {
            const cover = kamar.foto_kamar[0]
            return (
              <motion.div
                key={kamar.id}
                variants={card}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <Link
                  href={`/kamar/` + kamar.slug}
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
                      <CardDescription className="flex items-center gap-1">
                        <MapPin className="size-3" />
                        {kamar.kota}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-base font-semibold">
                        {formatRupiah(kamar.harga)}
                        <span className="text-muted-foreground text-xs font-normal">
                          {" "}
                          / bulan
                        </span>
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {formatUkuran(kamar.ukuran_panjang, kamar.ukuran_lebar)}
                        {kamar.include_listrik ? " · Listrik termasuk" : ""}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Mobile/tablet (<1024px): button below grid, centered */}
        <div className="mt-8 flex justify-center lg:hidden">
          <Button asChild variant="outline" size="sm">
            <Link href="/kamar">Lihat semua</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
