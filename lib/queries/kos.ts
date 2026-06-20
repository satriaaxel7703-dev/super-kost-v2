import { createClient } from "@/lib/supabase/server"

export type KosTipe = "putra" | "putri" | "campur"

export type KosDetail = {
  id: string
  nama_kos: string
  tipe: KosTipe
  kota: string
  alamat: string
  // Q7 grill: foto_kos dropped (foto_kamar[1] cukup untuk visual kos)
  latitude: number | null
  longitude: number | null
  nama_pemilik: string
  wa_pemilik: string
  rekening_bank: string
  nomor_rekening: string
  atas_nama: string
  fasilitas_umum: string[]
  peraturan_lainnya: string[]
  created_at: string
  updated_at: string
}

export async function getKosByOwner(): Promise<KosDetail[]> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from("kos")
    .select(
      "id, nama_kos, tipe, kota, alamat, latitude, longitude, nama_pemilik, wa_pemilik, rekening_bank, nomor_rekening, atas_nama, fasilitas_umum, peraturan_lainnya, created_at, updated_at"
    )
    .eq("owner_id", user.id)
    .order("nama_kos", { ascending: true })

  if (error) {
    throw new Error(`getKosByOwner: ${error.message}`)
  }

  return (data ?? []).map((row) => {
    return {
      id: row.id as string,
      nama_kos: row.nama_kos as string,
      tipe: (row.tipe as KosTipe) ?? "campur",
      kota: row.kota as string,
      alamat: row.alamat as string,
      latitude: (row.latitude as number | null) ?? null,
      longitude: (row.longitude as number | null) ?? null,
      nama_pemilik: row.nama_pemilik as string,
      wa_pemilik: row.wa_pemilik as string,
      rekening_bank: row.rekening_bank as string,
      nomor_rekening: row.nomor_rekening as string,
      atas_nama: row.atas_nama as string,
      fasilitas_umum: (row.fasilitas_umum as string[] | null) ?? [],
      peraturan_lainnya: (row.peraturan_lainnya as string[] | null) ?? [],
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
    }
  })
}

export async function getKosById(id: string): Promise<KosDetail | null> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .from("kos")
    .select(
      "id, nama_kos, tipe, kota, alamat, latitude, longitude, nama_pemilik, wa_pemilik, rekening_bank, nomor_rekening, atas_nama, fasilitas_umum, peraturan_lainnya, created_at, updated_at"
    )
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle()

  if (error) {
    throw new Error(`getKosById: ${error.message}`)
  }

  if (!data) return null

  return {
    id: data.id as string,
    nama_kos: data.nama_kos as string,
    tipe: (data.tipe as KosTipe) ?? "campur",
    kota: data.kota as string,
    alamat: data.alamat as string,
    latitude: (data.latitude as number | null) ?? null,
    longitude: (data.longitude as number | null) ?? null,
    nama_pemilik: data.nama_pemilik as string,
    wa_pemilik: data.wa_pemilik as string,
    rekening_bank: data.rekening_bank as string,
    nomor_rekening: data.nomor_rekening as string,
    atas_nama: data.atas_nama as string,
    fasilitas_umum: (data.fasilitas_umum as string[] | null) ?? [],
    peraturan_lainnya: (data.peraturan_lainnya as string[] | null) ?? [],
    created_at: data.created_at as string,
    updated_at: data.updated_at as string,
  }
}
