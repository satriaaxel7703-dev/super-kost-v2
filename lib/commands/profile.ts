import { createClient } from "@/lib/supabase/server"

// Q5 grill: only 4 wajib + foto. Drop tgl_lahir, pekerjaan, kota_asal,
// status, pendidikan_terakhir.
export type ProfileUpsertInput = {
  userId: string
  fields: {
    nama_lengkap: string
    no_whatsapp: string | null
    jenis_kelamin: "L" | "P" | null
    foto_url: string | null
  }
}

export type ProfileMutationResult =
  | { ok: true }
  | { ok: false; error: string; code: "db_error" }

export async function upsertProfileMutation(
  input: ProfileUpsertInput
): Promise<ProfileMutationResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from("profile")
    .upsert(
      {
        id: input.userId,
        nama_lengkap: input.fields.nama_lengkap,
        no_whatsapp: input.fields.no_whatsapp,
        jenis_kelamin: input.fields.jenis_kelamin,
        foto_url: input.fields.foto_url,
      },
      { onConflict: "id" }
    )

  if (error) {
    return { ok: false, error: error.message, code: "db_error" }
  }

  return { ok: true }
}

// Self-heal for users with NULL role (broken register flow where
// signUp didn't pass options.data.role). Sets role='pencari' on the
// given profile row. Idempotent — caller should verify role is NULL
// before invoking. Defensive: .is("role", null) prevents accidental
// overwrite of an existing role value.
export async function backfillProfileRoleMutation(
  userId: string
): Promise<ProfileMutationResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from("profile")
    .update({ role: "pencari" })
    .eq("id", userId)
    .is("role", null)

  if (error) {
    return { ok: false, error: error.message, code: "db_error" }
  }

  return { ok: true }
}
