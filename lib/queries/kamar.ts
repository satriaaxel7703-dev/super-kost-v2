import { createClient } from "@/lib/supabase/server"
import type { KosDetail, KosTipe } from "@/lib/queries/kos"

export type FeaturedKamar = {
  id: string
  nama_kamar: string
  harga: number
  slug: string
  foto_kamar: string[]
  include_listrik: boolean
  ukuran_panjang: number
  ukuran_lebar: number
  deskripsi: string
  kota: string
  tipe: KosTipe
}

// Konstanta untuk fallback saat join dengan tabel kos gagal/kos dihapus.
const FALLBACK_KOTA = "Unknown"
const FALLBACK_TIPE: KosTipe = "campur"

/**
 * Ambil N kamar terbaru dengan status 'tersedia' untuk section "Kamar Pilihan"
 * di landing page. Aman dipanggil tanpa auth (RLS policy `kamar_select_public_tersedia`
 * memfilter hanya `status='tersedia'` untuk role anon & authenticated).
 */
export async function getFeaturedKamar(limit: number): Promise<FeaturedKamar[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("kamar")
    .select(
      "id, nama_kamar, harga, slug, foto_kamar, include_listrik, ukuran_panjang, ukuran_lebar, deskripsi, kos:kos_id (kota, tipe)"
    )
    .eq("status", "tersedia")
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) {
    throw new Error(`getFeaturedKamar: ${error.message}`)
  }

  type Row = {
    id: string
    nama_kamar: string
    harga: number
    slug: string
    foto_kamar: string[] | null
    include_listrik: boolean
    ukuran_panjang: number | string
    ukuran_lebar: number | string
    deskripsi: string
    kos: { kota: string; tipe: KosTipe } | { kota: string; tipe: KosTipe }[] | null
  }

  return (data ?? []).map((row) => {
    const r = row as unknown as Row
    const kosRaw = r.kos
    const kos = Array.isArray(kosRaw) ? (kosRaw[0] ?? null) : kosRaw
    return {
      id: r.id,
      nama_kamar: r.nama_kamar,
      harga: r.harga,
      slug: r.slug,
      foto_kamar: r.foto_kamar ?? [],
      include_listrik: r.include_listrik ?? false,
      ukuran_panjang: Number(r.ukuran_panjang),
      ukuran_lebar: Number(r.ukuran_lebar),
      deskripsi: r.deskripsi,
      kota: kos?.kota ?? FALLBACK_KOTA,
      tipe: (kos?.tipe ?? FALLBACK_TIPE) as KosTipe,
    }
  })
}

export type PublicKamarListItem = {
  id: string
  nama_kamar: string
  harga: number
  slug: string
  foto_kamar: string[]
  include_listrik: boolean
  ukuran_panjang: number
  ukuran_lebar: number
  deskripsi: string
  nama_kos: string
  kota: string
  tipe: KosTipe
}

export type KamarFilter = {
  tipe?: KosTipe
  hargaMin?: number
  hargaMax?: number
  kota?: string
}

export async function listPublicKamar(
  filters?: KamarFilter
): Promise<PublicKamarListItem[]> {
  const supabase = await createClient()

  let q = supabase
    .from("kamar")
    .select(
      "id, nama_kamar, harga, slug, foto_kamar, include_listrik, ukuran_panjang, ukuran_lebar, deskripsi, kos:kos_id (nama_kos, kota, tipe)"
    )
    .eq("status", "tersedia")

  if (filters?.tipe) {
    q = q.eq("kos.tipe", filters.tipe)
  }
  if (filters?.kota) {
    q = q.eq("kos.kota", filters.kota)
  }
  if (filters?.hargaMin) {
    q = q.gte("harga", filters.hargaMin)
  }
  if (filters?.hargaMax) {
    q = q.lte("harga", filters.hargaMax)
  }

  const { data, error } = await q.order("created_at", { ascending: false })

  if (error) {
    throw new Error(`listPublicKamar: ${error.message}`)
  }

  type Row = {
    id: string
    nama_kamar: string
    harga: number
    slug: string
    foto_kamar: string[] | null
    include_listrik: boolean
    ukuran_panjang: number | string
    ukuran_lebar: number | string
    deskripsi: string
    kos:
      | { nama_kos: string; kota: string; tipe: KosTipe }
      | { nama_kos: string; kota: string; tipe: KosTipe }[]
      | null
  }

  return (data ?? []).map((row) => {
    const r = row as unknown as Row
    const kosRaw = r.kos
    const kos = Array.isArray(kosRaw) ? (kosRaw[0] ?? null) : kosRaw
    return {
      id: r.id,
      nama_kamar: r.nama_kamar,
      harga: r.harga,
      slug: r.slug,
      foto_kamar: r.foto_kamar ?? [],
      include_listrik: r.include_listrik ?? false,
      ukuran_panjang: Number(r.ukuran_panjang),
      ukuran_lebar: Number(r.ukuran_lebar),
      deskripsi: r.deskripsi,
      nama_kos: kos?.nama_kos ?? FALLBACK_KOTA,
      kota: kos?.kota ?? FALLBACK_KOTA,
      tipe: (kos?.tipe ?? FALLBACK_TIPE) as KosTipe,
    }
  })
}

// ============================================================
// Issue 03: owner-facing kamar queries (dashboard)
// ============================================================

export type KamarStatus = "tersedia" | "tidak_tersedia"

export type KamarDetail = {
  id: string
  kos_id: string
  nama_kamar: string
  harga: number
  ukuran_panjang: number
  ukuran_lebar: number
  include_listrik: boolean
  fasilitas_kamar: string[]
  fasilitas_km: string[]
  foto_kamar: string[]
  slug: string
  deskripsi: string
  status: KamarStatus
  created_at: string
  updated_at: string
}

export type KamarWithKos = KamarDetail & {
  kos: {
    id: string
    nama_kos: string
    kota: string
    tipe: KosTipe
    alamat: string
    latitude: number | null
    longitude: number | null
    fasilitas_umum: string[]
    peraturan_lainnya: string[]
    nama_pemilik: string
    wa_pemilik: string
  }
}

const KAMAR_COLUMNS =
  "id, kos_id, nama_kamar, harga, ukuran_panjang, ukuran_lebar, include_listrik, fasilitas_kamar, fasilitas_km, foto_kamar, slug, deskripsi, status, created_at, updated_at"

function mapKamar(row: Record<string, unknown>): KamarDetail {
  return {
    id: row.id as string,
    kos_id: row.kos_id as string,
    nama_kamar: row.nama_kamar as string,
    harga: Number(row.harga),
    ukuran_panjang: Number(row.ukuran_panjang),
    ukuran_lebar: Number(row.ukuran_lebar),
    include_listrik: Boolean(row.include_listrik),
    fasilitas_kamar: (row.fasilitas_kamar as string[] | null) ?? [],
    fasilitas_km: (row.fasilitas_km as string[] | null) ?? [],
    foto_kamar: (row.foto_kamar as string[] | null) ?? [],
    slug: row.slug as string,
    deskripsi: row.deskripsi as string,
    status: row.status as KamarStatus,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  }
}

export async function listKamarByKos(
  kosId: string,
  opts: { status?: KamarStatus } = {}
): Promise<KamarDetail[]> {
  const supabase = await createClient()

  let q = supabase.from("kamar").select(KAMAR_COLUMNS).eq("kos_id", kosId)
  if (opts.status) {
    q = q.eq("status", opts.status)
  }
  const { data, error } = await q.order("created_at", { ascending: false })

  if (error) {
    throw new Error(`listKamarByKos: ${error.message}`)
  }
  return (data ?? []).map((row) => mapKamar(row as Record<string, unknown>))
}

export async function getKamarById(
  id: string
): Promise<KamarDetail | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("kamar")
    .select(KAMAR_COLUMNS)
    .eq("id", id)
    .maybeSingle()

  if (error) {
    throw new Error(`getKamarById: ${error.message}`)
  }
  if (!data) return null
  return mapKamar(data as Record<string, unknown>)
}

export async function getKamarBySlug(
  slug: string
): Promise<KamarWithKos | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("kamar")
    .select(
      `${KAMAR_COLUMNS}, kos:kos_id (id, nama_kos, kota, tipe, wa_pemilik, alamat, latitude, longitude, fasilitas_umum, peraturan_lainnya, nama_pemilik)`
    )
    .eq("slug", slug)
    .maybeSingle()

  if (error) {
    throw new Error(`getKamarBySlug: ${error.message}`)
  }
  if (!data) return null
  const base = mapKamar(data as Record<string, unknown>)
  const kosArr = (data as { kos: KamarWithKos["kos"] | KamarWithKos["kos"][] | null }).kos
  const kos = Array.isArray(kosArr) ? (kosArr[0] ?? null) : kosArr
  if (!kos) return null
  return { ...base, kos }
}

function mapKamarWithKos(row: unknown): KamarWithKos {
  const base = mapKamar(row as Record<string, unknown>)
  const r = row as Record<string, unknown>
  const kosRaw = r.kos as KamarWithKos["kos"] | KamarWithKos["kos"][] | null
  const kos = Array.isArray(kosRaw) ? (kosRaw[0] ?? null) : kosRaw ?? null
  return {
    ...base,
    kos: {
      id: kos?.id ?? "",
      nama_kos: kos?.nama_kos ?? "",
      kota: kos?.kota ?? "",
      tipe: (kos?.tipe ?? "campur") as KosTipe,
      alamat: kos?.alamat ?? "",
      latitude: kos?.latitude ?? null,
      longitude: kos?.longitude ?? null,
      fasilitas_umum: kos?.fasilitas_umum ?? [],
      peraturan_lainnya: kos?.peraturan_lainnya ?? [],
      nama_pemilik: kos?.nama_pemilik ?? "",
      wa_pemilik: kos?.wa_pemilik ?? "",
    },
  }
}

export async function getSimilarKamar(
  excludeId: string,
  kosId: string,
  tipe: KosTipe,
  kota: string,
  limit: number = 3
): Promise<KamarWithKos[]> {
  const supabase = await createClient()
  const KAMAR_KOS_JOIN = `${KAMAR_COLUMNS}, kos:kos_id (id, nama_kos, kota, tipe, wa_pemilik, alamat, latitude, longitude, fasilitas_umum, peraturan_lainnya, nama_pemilik)`

  let q = supabase
    .from("kamar")
    .select(KAMAR_KOS_JOIN)
    .eq("kos_id", kosId)
    .neq("id", excludeId)
    .eq("status", "tersedia")
    .order("created_at", { ascending: false })
    .limit(limit)

  const { data, error } = await q

  if (error) {
    throw new Error(`getSimilarKamar: ${error.message}`)
  }

  const result = (data ?? []).map((row) => mapKamarWithKos(row))

  if (result.length >= limit) return result.slice(0, limit)

  const excludeIds = [excludeId, ...result.map((r) => r.id)]

  let q2 = supabase
    .from("kamar")
    .select(KAMAR_KOS_JOIN)
    .eq("status", "tersedia")
    .eq("kos.tipe", tipe)
    .eq("kos.kota", kota)
    .not("id", "in", `(${excludeIds.join(",")})`)
    .order("created_at", { ascending: false })
    .limit(limit - result.length)

  const { data: data2, error: error2 } = await q2

  if (error2) {
    throw new Error(`getSimilarKamar: ${error2.message}`)
  }

  const fallback = (data2 ?? []).map((row) => mapKamarWithKos(row))

  return [...result, ...fallback]
}

export async function countKamarByKos(
  kosId: string,
  opts: { status?: KamarStatus } = {}
): Promise<number> {
  const supabase = await createClient()

  let q = supabase
    .from("kamar")
    .select("id", { count: "exact", head: true })
    .eq("kos_id", kosId)
  if (opts.status) {
    q = q.eq("status", opts.status)
  }
  const { count, error } = await q

  if (error) {
    throw new Error(`countKamarByKos: ${error.message}`)
  }
  return count ?? 0
}
