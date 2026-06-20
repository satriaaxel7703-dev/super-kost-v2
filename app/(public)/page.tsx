import { redirect } from "next/navigation"

import { LandingPage } from "@/components/features/public/landing"
import { createClient } from "@/lib/supabase/server"

export default async function PublicLandingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase
      .from("profile")
      .select("role")
      .eq("id", user.id)
      .maybeSingle()

    if (profile?.role === "pemilik") {
      redirect("/dashboard")
    }
  }

  return <LandingPage />
}
