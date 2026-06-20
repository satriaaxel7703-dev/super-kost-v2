import { KamarPilihanSectionClient } from "./kamar-pilihan.client"
import { getFeaturedKamar } from "@/lib/queries/kamar"

// Server component: ambil 3 kamar tersedia terbaru, lalu render client wrapper.
// Jika kosong → return null (section tidak di-render per PRD §8.6).
export async function KamarPilihanSection() {
  const featured = await getFeaturedKamar(3)

  if (featured.length === 0) {
    return null
  }

  return <KamarPilihanSectionClient items={featured} />
}
