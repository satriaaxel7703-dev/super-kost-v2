import { KamarPageClient } from "@/components/features/public/kamar/kamar-page-client"
import { listPublicKamar } from "@/lib/queries/kamar"
import type { KosTipe } from "@/lib/queries/kos"

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function KamarPage({ searchParams }: Props) {
  const params = await searchParams

  const filters = {
    tipe: (
      typeof params.tipe === "string" ? params.tipe : undefined
    ) as KosTipe | undefined,
    kota: typeof params.kota === "string" ? params.kota : undefined,
    hargaMin:
      typeof params.hargaMin === "string"
        ? Number(params.hargaMin) || undefined
        : undefined,
    hargaMax:
      typeof params.hargaMax === "string"
        ? Number(params.hargaMax) || undefined
        : undefined,
  }

  const data = await listPublicKamar(filters)

  return <KamarPageClient data={data} />
}
