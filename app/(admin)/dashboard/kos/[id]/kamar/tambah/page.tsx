import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { KamarForm } from "@/components/features/dashboard/kamar/form"
import { Button } from "@/components/ui/button"
import { SidebarInset } from "@/components/ui/sidebar"
import { getKosById } from "@/lib/queries/kos"
import { createClient } from "@/lib/supabase/server"

type TambahKamarPageProps = {
  params: Promise<{ id: string }>
}

export default async function TambahKamarPage({ params }: TambahKamarPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/login")
  }

  const kos = await getKosById(id)
  if (!kos) {
    notFound()
  }

  return (
    <SidebarInset>
      <SiteHeader title="Tambah Kamar" />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          asChild
          className="self-start -ml-2"
        >
          <Link href={`/dashboard/kos/${id}`}>
            <ArrowLeft />
            Kembali ke {kos.nama_kos}
          </Link>
        </Button>
        <div className="flex justify-center">
          <KamarForm kosId={id} />
        </div>
      </div>
    </SidebarInset>
  )
}
