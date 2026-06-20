"use server"

import { revalidatePath } from "next/cache"

import { requirePemilik } from "@/lib/supabase/server"
import {
  createKosMutation,
  updateKosMutation,
} from "@/lib/commands/kos"
import { type KosValues } from "@/lib/validations/kos"

export type SubmitKosInput = {
  mode: "create" | "edit"
  fields: KosValues
  fasilitas: string[]
  peraturan: string[]
  kosId?: string
}

export type SubmitKosResult =
  | { ok: true; kosId: string }
  | { ok: false; error: string }

// Q7 grill: foto_kos dropped — kos tidak punya foto sendiri.
// Foto kos pakai foto_kamar[1] dari kamar pertama (read-only).
export async function submitKosForm(
  input: SubmitKosInput
): Promise<SubmitKosResult> {
  const auth = await requirePemilik()
  if (!auth.ok) {
    return { ok: false, error: auth.error }
  }
  const userId = auth.userId

  if (input.mode === "create") {
    const created = await createKosMutation({
      fields: input.fields,
      fasilitas: input.fasilitas,
      peraturan: input.peraturan,
      userId,
    })

    if (!created.ok) {
      return { ok: false, error: created.error }
    }

    revalidatePath("/dashboard/kos")
    revalidatePath("/dashboard")
    return { ok: true, kosId: created.kosId }
  }

  if (!input.kosId) {
    return { ok: false, error: "ID kos tidak ditemukan." }
  }

  const updated = await updateKosMutation({
    kosId: input.kosId,
    fields: input.fields,
    fasilitas: input.fasilitas,
    peraturan: input.peraturan,
    userId,
  })

  if (!updated.ok) {
    return { ok: false, error: updated.error }
  }

  revalidatePath("/dashboard/kos")
  revalidatePath(`/dashboard/kos/${input.kosId}/edit`)
  revalidatePath("/dashboard")
  return { ok: true, kosId: input.kosId }
}
