import { cache } from "react"

import { backfillProfileRoleMutation } from "@/lib/commands/profile"
import { createClient } from "@/lib/supabase/server"

// Profile is "complete" when all 4 wajib fields are non-null AND non-empty.
// Per Q5 grill: 4 field wajib = nama_lengkap, no_whatsapp, role, jenis_kelamin.
// Enforced at app level (Zod) — DB allows null per migration 00102.
//
// Self-heal (migration 00108): if 3 user-editable fields are filled but
// `role` is NULL (e.g. signUp didn't pass options.data.role and the
// trigger inserted NULL), auto-backfill role='pencari' so the user can
// proceed. The form intentionally has no `role` field (role is set at
// register time), so this is the only way to recover. Idempotent.
export const getProfileComplete = cache(
  async (userId: string): Promise<boolean> => {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("profile")
      .select("nama_lengkap, no_whatsapp, role, jenis_kelamin")
      .eq("id", userId)
      .maybeSingle()

    if (error || !data) return false

    const userFieldsComplete =
      Boolean(data.nama_lengkap?.trim()) &&
      Boolean(data.no_whatsapp?.trim()) &&
      Boolean(data.jenis_kelamin)

    if (Boolean(data.role)) {
      return userFieldsComplete
    }

    if (userFieldsComplete) {
      await backfillProfileRoleMutation(userId)
      return true
    }

    return false
  }
)
