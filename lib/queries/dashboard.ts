import { getKosByOwner } from "@/lib/queries/kos"
import { countKamarByKos } from "@/lib/queries/kamar"

export type DashboardStats = {
  totalKos: number
  totalKamar: number
  tersedia: number
  tidakTersedia: number
  kosId: string | null
  kosName: string | null
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const kosList = await getKosByOwner()

  if (kosList.length === 0) {
    return {
      totalKos: 0,
      totalKamar: 0,
      tersedia: 0,
      tidakTersedia: 0,
      kosId: null,
      kosName: null,
    }
  }

  const kos = kosList[0]!
  const [totalKamar, tersedia, tidakTersedia] = await Promise.all([
    countKamarByKos(kos.id),
    countKamarByKos(kos.id, { status: "tersedia" }),
    countKamarByKos(kos.id, { status: "tidak_tersedia" }),
  ])

  return {
    totalKos: 1,
    totalKamar,
    tersedia,
    tidakTersedia,
    kosId: kos.id,
    kosName: kos.nama_kos,
  }
}
