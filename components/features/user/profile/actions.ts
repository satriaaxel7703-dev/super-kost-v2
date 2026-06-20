"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import { uploadFotoBatch } from "@/lib/storage/upload"
import { upsertProfileMutation } from "@/lib/commands/profile"
import { MAX_PROFILE_FOTO_BYTES } from "@/lib/hooks/use-file-upload"

// Q5 grill: 4 wajib + foto. Drop tgl_lahir, pekerjaan, kota_asal,
// status, pendidikan_terakhir.
export type SubmitProfileInput = {
  nama_lengkap: string
  no_whatsapp: string
  jenis_kelamin: "L" | "P" | ""
  existingFotoUrl: string | null
  pendingFoto: { id: string; file: File } | null
}

export type SubmitProfileResult =
  | { ok: true }
  | { ok: false; error: string }

function emptyOrNull(v: string | undefined): string | null {
  return v && v.length > 0 ? v : null
}

function emptyEnumOrNull(
  v: "L" | "P" | "" | undefined
): "L" | "P" | null {
  return v === "L" || v === "P" ? v : null
}

export async function submitProfileForm(
  input: SubmitProfileInput
): Promise<SubmitProfileResult> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: "Belum terautentikasi." }
  }

  let fotoUrl: string | null = input.existingFotoUrl

  if (input.pendingFoto) {
    if (input.pendingFoto.file.size > MAX_PROFILE_FOTO_BYTES) {
      return {
        ok: false,
        error: `Ukuran foto maksimal ${MAX_PROFILE_FOTO_BYTES / 1024 / 1024}MB.`,
      }
    }
    const uploaded = await uploadFotoBatch(user.id, "profile-foto", [
      input.pendingFoto,
    ])
    if (uploaded.length > 0) {
      fotoUrl = uploaded[0].url
    }
  }

  const result = await upsertProfileMutation({
    userId: user.id,
    fields: {
      nama_lengkap: input.nama_lengkap,
      no_whatsapp: emptyOrNull(input.no_whatsapp),
      jenis_kelamin: emptyEnumOrNull(input.jenis_kelamin),
      foto_url: fotoUrl,
    },
  })

  if (!result.ok) {
    return { ok: false, error: result.error }
  }

  revalidatePath("/profile")
  revalidatePath("/dashboard")
  return { ok: true }
}
