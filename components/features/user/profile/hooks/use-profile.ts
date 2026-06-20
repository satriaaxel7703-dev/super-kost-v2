"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import type { UseFormReturn } from "react-hook-form"
import type { ProfileValues } from "@/lib/validations/profile"
import { createClient } from "@/lib/supabase/client"

type LoadProfileResult = {
  hadExisting: boolean
  fotoUrl: string | null
}

type UseProfileLoaderResult = {
  isLoading: boolean
  loadProfile: (
    form: UseFormReturn<ProfileValues>
  ) => Promise<LoadProfileResult>
}

export function useProfileLoader(): UseProfileLoaderResult {
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(true)

  const loadProfile = React.useCallback(
    async (
      form: UseFormReturn<ProfileValues>
    ): Promise<LoadProfileResult> => {
      const supabase = createClient()

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/login")
        return { hadExisting: false, fotoUrl: null }
      }

      const { data: profile } = await supabase
        .from("profile")
        .select("nama_lengkap, no_whatsapp, role, jenis_kelamin, foto_url")
        .eq("id", user.id)
        .maybeSingle()

      if (profile) {
        form.reset({
          nama_lengkap: profile.nama_lengkap ?? user.user_metadata?.name ?? "",
          no_whatsapp: profile.no_whatsapp ?? "",
          role: (profile.role as ProfileValues["role"]) ?? "pencari",
          jenis_kelamin:
            (profile.jenis_kelamin as "L" | "P" | null) ?? "",
        })

        setIsLoading(false)
        return { hadExisting: true, fotoUrl: profile.foto_url ?? null }
      }

      setIsLoading(false)
      return { hadExisting: false, fotoUrl: null }
    },
    [router]
  )

  return { isLoading, loadProfile }
}
