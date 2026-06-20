"use client"

import * as React from "react"
import Image from "next/image"
import { ImageIcon } from "lucide-react"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import { cn } from "@/lib/utils"

export function KamarSlider({ fotoKamar }: { fotoKamar: string[] }) {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)

  React.useEffect(() => {
    if (!api) return
    setCurrent(api.selectedScrollSnap())
    api.on("select", () => setCurrent(api.selectedScrollSnap()))
  }, [api])

  if (!fotoKamar.length) {
    return (
      <div className="bg-muted flex aspect-video w-full items-center justify-center rounded-xl border">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <ImageIcon className="size-10" />
          <span className="text-sm">Belum ada foto</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <Carousel setApi={setApi} className="w-full" opts={{ loop: true }}>
        <CarouselContent>
          {fotoKamar.map((url, i) => (
            <CarouselItem key={url}>
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted">
                <Image
                  src={url}
                  alt={`Foto kamar ${i + 1}`}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                  priority={i === 0}
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-3" />
        <CarouselNext className="right-3" />
      </Carousel>

      <div className="flex gap-2 overflow-x-auto px-1">
        {fotoKamar.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => api?.scrollTo(i)}
            className={cn(
              "relative size-16 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition",
              i === current
                ? "border-primary opacity-100"
                : "border-transparent opacity-60 hover:opacity-80"
            )}
          >
            <Image
              src={url}
              alt={`Thumbnail ${i + 1}`}
              fill
              sizes="64px"
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  )
}
