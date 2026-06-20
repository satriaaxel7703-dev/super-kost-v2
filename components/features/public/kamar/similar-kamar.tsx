import Image from "next/image"
import Link from "next/link"
import { ImageIcon } from "lucide-react"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { formatRupiah } from "@/lib/format"
import type { KamarWithKos } from "@/lib/queries/kamar"

export function SimilarKamar({ kamar }: { kamar: KamarWithKos[] }) {
  if (!kamar.length) return null

  return (
    <div className="space-y-4">
      <Carousel className="w-full">
        <CarouselContent>
          {kamar.map((k) => (
            <CarouselItem
              key={k.id}
              className="basis-full sm:basis-1/2 lg:basis-1/3"
            >
              <Link
                href={`/kamar/${k.slug}`}
                className="group block focus-visible:outline-none"
              >
                <div className="overflow-hidden rounded-xl border bg-background transition hover:shadow-md">
                  <div className="relative aspect-video w-full overflow-hidden bg-muted">
                    {k.foto_kamar[0] ? (
                      <Image
                        src={k.foto_kamar[0]}
                        alt={k.nama_kamar}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground text-xs">
                        <ImageIcon className="size-6" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-1 text-sm font-medium">
                      {k.nama_kamar}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {k.kos.nama_kos}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatRupiah(k.harga)}
                    </p>
                  </div>
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-4" />
        <CarouselNext className="-right-4" />
      </Carousel>
    </div>
  )
}
