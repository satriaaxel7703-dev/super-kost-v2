"use client"

import { createClient } from "@/lib/supabase/client"

// Validasi returnUrl: harus same-origin path (mulai dengan "/", BUKAN "//"
// atau mengandung "://"). Cegah open-redirect attack.
export function safeReturnUrl(raw: string | undefined | null): string | null {
  if (!raw) return null
  if (typeof raw !== "string") return null
  if (!raw.startsWith("/")) return null
  if (raw.startsWith("//")) return null
  if (raw.includes("://")) return null
  return raw
}

// Dipanggil setelah signIn/signUp berhasil. Kalau role user 'pemilik' →
// /dashboard. Else → fallback (login: '/', register: '/profile').
//
// Penting: jika session belum terbentuk (mis. email confirmation ON),
// `getUser` return null → fallback digunakan.
export async function resolvePostAuthRedirect(
  fallback: string
): Promise<string> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return fallback

  const { data } = await supabase
    .from("profile")
    .select("role")
    .eq("id", user.id)
    .maybeSingle()

  if (data?.role === "pemilik") return "/dashboard"
  return fallback
}
