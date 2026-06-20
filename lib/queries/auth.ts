import { cache } from "react"
import { createClient } from "@/lib/supabase/server"

export type AppRole = "pencari" | "pemilik"

export type SessionUser = {
  id: string
  email: string | null
}

export type UserWithRole = {
  user: SessionUser
  role: AppRole | null
  namaLengkap: string | null
  fotoUrl: string | null
}

export const getSession = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  return {
    id: user.id,
    email: user.email ?? null,
  }
})

export const getRole = cache(
  async (userId: string): Promise<AppRole | null> => {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("profile")
      .select("role")
      .eq("id", userId)
      .maybeSingle()

    if (error || !data) return null
    return (data.role as AppRole | null) ?? null
  }
)

export const getCurrentUserWithRole = cache(
  async (): Promise<UserWithRole | null> => {
    const user = await getSession()
    if (!user) return null
    const supabase = await createClient()
    const { data } = await supabase
      .from("profile")
      .select("role, nama_lengkap, foto_url")
      .eq("id", user.id)
      .maybeSingle()
    return {
      user,
      role: (data?.role as AppRole | null) ?? null,
      namaLengkap: data?.nama_lengkap ?? null,
      fotoUrl: data?.foto_url ?? null,
    }
  }
)

// Pure decision for requirePemilik guard. Extracted for testability.
// Issue #5: server-side guard for actions restricted to pemilik.
export type RequirePemilikDecision =
  | { ok: true; userId: string }
  | { ok: false; code: "unauthenticated" | "forbidden" }

export function decideRequirePemilik(
  user: { id: string } | null,
  profile: { role: string } | null
): RequirePemilikDecision {
  if (!user) return { ok: false, code: "unauthenticated" }
  if (!profile || profile.role !== "pemilik") {
    return { ok: false, code: "forbidden" }
  }
  return { ok: true, userId: user.id }
}
