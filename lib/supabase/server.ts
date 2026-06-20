import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

import {
  decideRequirePemilik,
  getRole,
  getSession,
} from "@/lib/queries/auth"

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

export type RequirePemilikResult =
  | { ok: true; userId: string }
  | { ok: false; error: string; code: "unauthenticated" | "forbidden" }

export async function requirePemilik(): Promise<RequirePemilikResult> {
  const session = await getSession()
  const role = session ? await getRole(session.id) : null
  const profile = role ? { role } : null
  const decision = decideRequirePemilik(session, profile)

  if (decision.ok) {
    return { ok: true, userId: decision.userId }
  }

  return {
    ok: false,
    error:
      decision.code === "unauthenticated"
        ? "Belum terautentikasi."
        : "Hanya pemilik yang dapat melakukan aksi ini.",
    code: decision.code,
  }
}
