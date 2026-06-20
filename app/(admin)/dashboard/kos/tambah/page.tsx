import Link from "next/link"
import { redirect } from "next/navigation"
import { UserRound } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { KosForm } from "@/components/features/dashboard/kos/form"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { SidebarInset } from "@/components/ui/sidebar"
import { getKosByOwner } from "@/lib/queries/kos"
import { createClient } from "@/lib/supabase/server"

export default async function TambahKosPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // 1 Pemilik = 1 Kos (UNIQUE owner_id). UI guard: redirect kalau sudah punya.
  const existingKos = await getKosByOwner()
  if (existingKos.length > 0) {
    redirect(`/dashboard/kos/${existingKos[0]!.id}/edit`)
  }

  const { data: profile } = await supabase
    .from("profile")
    .select("nama_lengkap, no_whatsapp")
    .eq("id", user.id)
    .single()

  const namaPemilik = profile?.nama_lengkap ?? ""
  const waPemilik = profile?.no_whatsapp ?? ""
  const profilLengkap = !!namaPemilik && !!waPemilik

  return (
    <SidebarInset>
      <SiteHeader title="Tambah Kos" />
      <div className="flex flex-1 justify-center p-4 md:p-6">
        {profilLengkap ? (
          <KosForm
            mode="create"
            namaPemilik={namaPemilik}
            waPemilik={waPemilik}
          />
        ) : (
          <Empty className="w-full max-w-md">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UserRound />
              </EmptyMedia>
              <EmptyTitle>Lengkapi Profil Dulu</EmptyTitle>
              <EmptyDescription>
                Untuk mendaftarkan kos, nama dan No. WhatsApp di profil Anda
                harus diisi.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild>
                <Link href="/dashboard/profile">Lengkapi Profil</Link>
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </div>
    </SidebarInset>
  )
}
