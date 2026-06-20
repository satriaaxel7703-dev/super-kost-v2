import { MapPin } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { IconList } from "@/components/shared/icon-list"
import { Separator } from "@/components/ui/separator"
import { formatUkuran, KOS_TIPE_LABEL } from "@/lib/format"
import type { KamarWithKos } from "@/lib/queries/kamar"

import { DetailMap } from "./detail-map"
import { InfoCardDesktop, InfoCardMobile } from "./info-card"
import { KamarSlider } from "./kamar-slider"
import { SimilarKamar } from "./similar-kamar"

function Section({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">{label}</h2>
      {children}
    </div>
  )
}

export function DetailPage({
  kamar,
  similarKamar,
}: {
  kamar: KamarWithKos
  similarKamar: KamarWithKos[]
}) {
  const hasLokasi =
    kamar.kos.latitude !== null && kamar.kos.longitude !== null

  return (
    <>
      <InfoCardMobile kamar={kamar} />

      <div className="mx-auto max-w-6xl px-4 py-6 lg:py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Left column — content sections */}
          <div className="flex flex-col gap-8">
            {/* 1. Header */}
            <Section label={kamar.nama_kamar}>
              <div className="flex flex-wrap items-center gap-2 text-muted-foreground text-sm">
                <Badge variant="secondary">
                  {KOS_TIPE_LABEL[kamar.kos.tipe]}
                </Badge>
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {kamar.kos.nama_kos}, {kamar.kos.kota}
                </span>
              </div>
            </Section>

            {/* 2. Slider foto */}
            <KamarSlider fotoKamar={kamar.foto_kamar} />

            <Separator />

            {/* 3. Tentang */}
            <Section label="Tentang">
              <p className="text-foreground/80 leading-relaxed">
                {kamar.deskripsi}
              </p>
            </Section>

            {/* 4. Spesifikasi */}
            <Section label="Spesifikasi">
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Ukuran</dt>
                  <dd className="font-medium">
                    {formatUkuran(kamar.ukuran_panjang, kamar.ukuran_lebar)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Listrik</dt>
                  <dd className="font-medium">
                    {kamar.include_listrik ? "Termasuk" : "Tidak termasuk"}
                  </dd>
                </div>
              </dl>
            </Section>

            {/* 5. Fasilitas Kamar */}
            <Section label="Fasilitas Kamar">
              <IconList
                items={kamar.fasilitas_kamar}
                empty="Belum ada fasilitas kamar yang didaftarkan."
              />
            </Section>

            {/* 6. Fasilitas KM */}
            <Section label="Fasilitas Kamar Mandi">
              <IconList
                items={kamar.fasilitas_km}
                empty="Belum ada fasilitas kamar mandi yang didaftarkan."
              />
            </Section>

            {/* 7. Peraturan */}
            <Section label="Peraturan">
              <IconList
                items={kamar.kos.peraturan_lainnya}
                empty="Belum ada peraturan yang didaftarkan."
              />
            </Section>

            {/* 8. Fasilitas Umum */}
            <Section label="Fasilitas Umum">
              <IconList
                items={kamar.kos.fasilitas_umum}
                empty="Belum ada fasilitas umum yang didaftarkan."
              />
            </Section>

            <Separator />

            {/* 9. Similar Kamar */}
            <Section label="Kamar Serupa">
              <SimilarKamar kamar={similarKamar} />
            </Section>

            {/* 10. Lokasi */}
            <Section label="Lokasi">
              {hasLokasi ? (
                <DetailMap
                  latitude={kamar.kos.latitude as number}
                  longitude={kamar.kos.longitude as number}
                  alamat={kamar.kos.alamat}
                />
              ) : (
                <p className="text-muted-foreground text-sm">
                  Belum ada informasi lokasi.
                </p>
              )}
            </Section>

            {/* 11. Kontak */}
            <Section label="Kontak Pemilik">
              <dl className="grid gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <dt className="w-20 shrink-0 text-muted-foreground">
                    Nama
                  </dt>
                  <dd>{kamar.kos.nama_pemilik}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="w-20 shrink-0 text-muted-foreground">
                    WhatsApp
                  </dt>
                  <dd>{kamar.kos.wa_pemilik}</dd>
                </div>
              </dl>
            </Section>
          </div>

          {/* Right column — sticky info card (desktop only) */}
          <div>
            <InfoCardDesktop kamar={kamar} />
          </div>
        </div>
      </div>
    </>
  )
}
