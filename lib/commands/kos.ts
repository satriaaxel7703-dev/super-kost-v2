import { createClient } from "@/lib/supabase/server"

import type { KosValues } from "@/lib/validations/kos"

export type KosMutationInput = {
  fields: KosValues
  fasilitas: string[]
  peraturan: string[]
  userId: string
}

export type KosMutationResult =
  | { ok: true; kosId: string }
  | { ok: false; error: string; code: "db_error" | "already_exists" }

function toPayload(
  fields: KosValues,
  fasilitas: string[],
  peraturan: string[],
  userId: string
) {
  const empty = (v: string | undefined) => (v && v.length > 0 ? v : null)
  return {
    owner_id: userId,
    nama_kos: fields.nama_kos,
    tipe: fields.tipe,
    alamat: fields.alamat,
    kota: fields.kota,
    nama_pemilik: fields.nama_pemilik,
    wa_pemilik: fields.wa_pemilik,
    latitude: empty(fields.latitude) ? Number(fields.latitude) : null,
    longitude: empty(fields.longitude) ? Number(fields.longitude) : null,
    rekening_bank: fields.rekening_bank,
    nomor_rekening: fields.nomor_rekening,
    atas_nama: fields.atas_nama,
    fasilitas_umum: fasilitas,
    peraturan_lainnya: peraturan,
  }
}

export async function createKosMutation(
  input: KosMutationInput
): Promise<KosMutationResult> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("kos")
    .insert(toPayload(input.fields, input.fasilitas, input.peraturan, input.userId))
    .select("id")
    .single()

  if (error || !data) {
    // Postgres unique_violation: 1 Pemilik = 1 Kos (UNIQUE owner_id).
    if (error?.code === "23505") {
      return {
        ok: false,
        error:
          "Anda sudah mendaftarkan Kos. Setiap pemilik hanya boleh memiliki 1 Kos.",
        code: "already_exists",
      }
    }
    return {
      ok: false,
      error: error?.message ?? "Gagal mendaftarkan kos.",
      code: "db_error",
    }
  }

  return { ok: true, kosId: data.id }
}

export type UpdateKosInput = KosMutationInput & { kosId: string }

export async function updateKosMutation(
  input: UpdateKosInput
): Promise<{ ok: true } | { ok: false; error: string; code: "db_error" | "forbidden" }> {
  const supabase = await createClient()

  const { data: owned, error: ownError } = await supabase
    .from("kos")
    .select("owner_id")
    .eq("id", input.kosId)
    .maybeSingle()

  if (ownError) {
    return { ok: false, error: ownError.message, code: "db_error" }
  }
  if (!owned || owned.owner_id !== input.userId) {
    return { ok: false, error: "Tidak punya akses ke kos ini.", code: "forbidden" }
  }

  const { error } = await supabase
    .from("kos")
    .update(toPayload(input.fields, input.fasilitas, input.peraturan, input.userId))
    .eq("id", input.kosId)

  if (error) {
    return { ok: false, error: error.message, code: "db_error" }
  }

  return { ok: true }
}
