import { createClient } from "@/lib/supabase/server"
import { deleteFoto } from "@/lib/storage/upload"

import type { KamarValues } from "@/lib/validations/kamar"

export type KamarMutationResult =
  | { ok: true; kamarId: string }
  | { ok: false; error: string; code: "db_error" | "forbidden" | "kos_not_found" }

export type KamarUpdateResult =
  | { ok: true }
  | { ok: false; error: string; code: "db_error" | "forbidden" }

export type KamarDeleteResult =
  | { ok: true }
  | { ok: false; error: string; code: "db_error" | "forbidden" }

export type KamarToggleResult =
  | { ok: true; status: "tersedia" | "tidak_tersedia" }
  | { ok: false; error: string; code: "db_error" | "forbidden" }

function toPayload(
  fields: KamarValues,
  fotoUrls: string[]
): Omit<KamarValues, "harga" | "ukuran_panjang" | "ukuran_lebar"> & {
  harga: number
  ukuran_panjang: number
  ukuran_lebar: number
  foto_kamar: string[]
} {
  return {
    nama_kamar: fields.nama_kamar,
    harga: fields.harga,
    ukuran_panjang: fields.ukuran_panjang,
    ukuran_lebar: fields.ukuran_lebar,
    include_listrik: fields.include_listrik,
    fasilitas_kamar: fields.fasilitas_kamar,
    fasilitas_km: fields.fasilitas_km,
    foto_kamar: fotoUrls,
    deskripsi: fields.deskripsi,
    status: fields.status,
  }
}

async function assertKosOwnedBy(
  userId: string,
  kosId: string
): Promise<{ ok: true } | { ok: false; code: "forbidden" | "kos_not_found"; error: string }> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("kos")
    .select("owner_id")
    .eq("id", kosId)
    .maybeSingle()

  if (error) {
    return { ok: false, code: "kos_not_found", error: error.message }
  }
  if (!data) {
    return { ok: false, code: "kos_not_found", error: "Kos tidak ditemukan." }
  }
  if (data.owner_id !== userId) {
    return { ok: false, code: "forbidden", error: "Tidak punya akses ke kos ini." }
  }
  return { ok: true }
}

async function assertKamarOwnedBy(
  userId: string,
  kamarId: string
): Promise<
  | { ok: true; kosId: string; foto_kamar: string[] }
  | { ok: false; code: "forbidden" | "kos_not_found"; error: string }
> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("kamar")
    .select("kos_id, foto_kamar")
    .eq("id", kamarId)
    .maybeSingle()

  if (error || !data) {
    return { ok: false, code: "kos_not_found", error: "Kamar tidak ditemukan." }
  }
  const ownership = await assertKosOwnedBy(userId, data.kos_id as string)
  if (!ownership.ok) {
    return { ok: false, code: "forbidden", error: "Tidak punya akses ke kamar ini." }
  }
  return {
    ok: true,
    kosId: data.kos_id as string,
    foto_kamar: (data.foto_kamar as string[]) ?? [],
  }
}

export async function createKamarMutation(input: {
  kosId: string
  fields: KamarValues
  fotoUrls: string[]
  userId: string
}): Promise<KamarMutationResult> {
  const ownership = await assertKosOwnedBy(input.userId, input.kosId)
  if (!ownership.ok) {
    return {
      ok: false,
      error: ownership.error,
      code: ownership.code === "forbidden" ? "forbidden" : "kos_not_found",
    }
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("kamar")
    .insert({
      kos_id: input.kosId,
      ...toPayload(input.fields, input.fotoUrls),
    })
    .select("id")
    .single()

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Gagal membuat kamar.",
      code: "db_error",
    }
  }

  return { ok: true, kamarId: data.id as string }
}

export async function updateKamarMutation(input: {
  kamarId: string
  fields: KamarValues
  fotoUrls: string[]
  userId: string
}): Promise<KamarUpdateResult> {
  const ownership = await assertKamarOwnedBy(input.userId, input.kamarId)
  if (!ownership.ok) {
    return {
      ok: false,
      error: ownership.error,
      code: ownership.code === "forbidden" ? "forbidden" : "db_error",
    }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("kamar")
    .update(toPayload(input.fields, input.fotoUrls))
    .eq("id", input.kamarId)

  if (error) {
    return { ok: false, error: error.message, code: "db_error" }
  }

  return { ok: true }
}

export async function deleteKamarMutation(input: {
  kamarId: string
  userId: string
}): Promise<KamarDeleteResult> {
  const ownership = await assertKamarOwnedBy(input.userId, input.kamarId)
  if (!ownership.ok) {
    return {
      ok: false,
      error: ownership.error,
      code: ownership.code === "forbidden" ? "forbidden" : "db_error",
    }
  }

  // Best-effort: hapus foto di storage. Jangan gagal delete kalau storage
  // error — log only via console (prod: bisa di-replace dengan proper logger).
  for (const url of ownership.foto_kamar) {
    try {
      await deleteFoto("kamar-foto", url)
    } catch (e) {
      console.error("[deleteKamarMutation] storage cleanup failed", e)
    }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("kamar")
    .delete()
    .eq("id", input.kamarId)

  if (error) {
    return { ok: false, error: error.message, code: "db_error" }
  }

  return { ok: true }
}

export async function toggleKamarStatusMutation(input: {
  kamarId: string
  userId: string
}): Promise<KamarToggleResult> {
  const ownership = await assertKamarOwnedBy(input.userId, input.kamarId)
  if (!ownership.ok) {
    return {
      ok: false,
      error: ownership.error,
      code: ownership.code === "forbidden" ? "forbidden" : "db_error",
    }
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("kamar")
    .select("status")
    .eq("id", input.kamarId)
    .maybeSingle()

  if (error || !data) {
    return { ok: false, error: "Kamar tidak ditemukan.", code: "db_error" }
  }

  const current = data.status as "tersedia" | "tidak_tersedia"
  const next: "tersedia" | "tidak_tersedia" =
    current === "tersedia" ? "tidak_tersedia" : "tersedia"

  const { error: updateError } = await supabase
    .from("kamar")
    .update({ status: next })
    .eq("id", input.kamarId)

  if (updateError) {
    return { ok: false, error: updateError.message, code: "db_error" }
  }

  return { ok: true, status: next }
}
