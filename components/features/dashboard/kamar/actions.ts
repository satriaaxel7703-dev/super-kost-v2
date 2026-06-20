"use server"

import { revalidatePath } from "next/cache"

import { requirePemilik } from "@/lib/supabase/server"
import { uploadFotoBatch } from "@/lib/storage/upload"
import { createKamarMutation, updateKamarMutation } from "@/lib/commands/kamar"
import type { KamarValues } from "@/lib/validations/kamar"

export type SubmitKamarInput = {
  mode: "create" | "edit"
  kosId: string
  fields: KamarValues
  fotoItems: { id: string; file: File }[]
  kamarId?: string
}

export type SubmitKamarResult =
  | { ok: true; kamarId: string }
  | { ok: false; error: string }

export async function submitKamarForm(
  input: SubmitKamarInput
): Promise<SubmitKamarResult> {
  const auth = await requirePemilik()
  if (!auth.ok) {
    return { ok: false, error: auth.error }
  }
  const userId = auth.userId

  if (input.mode === "create") {
    // 1) Insert kamar row dulu untuk dapat id (dipakai di storage path).
    const created = await createKamarMutation({
      kosId: input.kosId,
      fields: input.fields,
      fotoUrls: [],
      userId,
    })
    if (!created.ok) {
      return { ok: false, error: created.error }
    }
    const kamarId = created.kamarId

    // 2) Upload foto (kalau ada) dengan path {owner_id}/{kamar_id}/{filename}.
    let fotoUrls: string[] = []
    if (input.fotoItems.length > 0) {
      const uploaded = await uploadFotoBatch({
        bucket: "kamar-foto",
        ownerId: userId,
        kamarId,
        items: input.fotoItems,
      })
      fotoUrls = uploaded.map((u) => u.url)
    }

    // 3) Update row dengan foto URLs (kalau ada).
    if (fotoUrls.length > 0) {
      const updated = await updateKamarMutation({
        kamarId,
        fields: input.fields,
        fotoUrls,
        userId,
      })
      if (!updated.ok) {
        return { ok: false, error: updated.error }
      }
    }

    revalidatePath(`/dashboard/kos/${input.kosId}`)
    revalidatePath("/dashboard")
    return { ok: true, kamarId }
  }

  // mode edit
  if (!input.kamarId) {
    return { ok: false, error: "ID kamar tidak ditemukan." }
  }
  const updated = await updateKamarMutation({
    kamarId: input.kamarId,
    fields: input.fields,
    fotoUrls: input.fields.foto_kamar,
    userId,
  })
  if (!updated.ok) {
    return { ok: false, error: updated.error }
  }

  revalidatePath(`/dashboard/kos/${input.kosId}`)
  revalidatePath("/dashboard")
  return { ok: true, kamarId: input.kamarId }
}
