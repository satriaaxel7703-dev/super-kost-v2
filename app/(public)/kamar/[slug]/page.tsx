import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DetailPage } from "@/components/features/public/kamar/detail-page"
import { getKamarBySlug, getSimilarKamar } from "@/lib/queries/kamar"

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const kamar = await getKamarBySlug(slug)

  if (!kamar) {
    return { title: "Kamar tidak ditemukan" }
  }

  return {
    title: `${kamar.nama_kamar} — ${kamar.kos.nama_kos}`,
    description: kamar.deskripsi.slice(0, 160),
    openGraph: {
      title: `${kamar.nama_kamar} — ${kamar.kos.nama_kos}`,
      description: kamar.deskripsi.slice(0, 160),
      images: kamar.foto_kamar[0] ? [{ url: kamar.foto_kamar[0] }] : [],
    },
  }
}

export default async function KamarDetailPage({ params }: Props) {
  const { slug } = await params
  const kamar = await getKamarBySlug(slug)

  if (!kamar) {
    notFound()
  }

  const similarKamar = await getSimilarKamar(
    kamar.id,
    kamar.kos_id,
    kamar.kos.tipe,
    kamar.kos.kota,
    3
  )

  return <DetailPage kamar={kamar} similarKamar={similarKamar} />
}
