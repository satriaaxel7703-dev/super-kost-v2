import { redirect } from "next/navigation"

import { AppSidebar } from "@/components/app-sidebar"
import { SidebarProvider } from "@/components/ui/sidebar"
import { createClient } from "@/lib/supabase/server"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: profile } = await supabase
    .from("profile")
    .select("id, nama_lengkap, foto_url, role")
    .eq("id", user.id)
    .maybeSingle()

  if (!profile || profile.role !== "pemilik") {
    redirect("/login")
  }

  const navUser = {
    name: profile.nama_lengkap ?? user.email ?? "Pemilik",
    email: user.email ?? "",
    avatar: profile.foto_url ?? "",
  }

  const { data: kos } = await supabase
    .from("kos")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle()

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar user={navUser} kosId={kos?.id} variant="inset" />
      {children}
    </SidebarProvider>
  )
}
