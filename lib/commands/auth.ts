"use server"

import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"

export type SignOutResult = { ok: true } | { ok: false; error: string }

export async function signOut(): Promise<SignOutResult> {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    return { ok: false, error: error.message }
  }

  redirect("/login")
}
