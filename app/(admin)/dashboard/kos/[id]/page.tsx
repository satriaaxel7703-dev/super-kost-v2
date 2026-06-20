import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, Bed, Plus } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { KamarCard } from "@/components/features/dashboard/kamar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { SidebarInset } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { getKosById } from "@/lib/queries/kos"
import { listKamarByKos } from "@/lib/queries/kamar"
import { createClient } from "@/lib/supabase/server"
import { KOS_TIPE_LABEL } from "@/lib/format"

type KosDetailPageProps = {
  params: Promise<{ id: string }>
}

export default async function KosDetailPage({ params }: KosDetailPageProps) {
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

  const kamars = await listKamarByKos(id)

  return (
    <SidebarInset>
      <SiteHeader title={kos.nama_kos} />
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            asChild
            className="mb-2 -ml-2"
          >
            <Link href="/dashboard/kos">
              <ArrowLeft />
              Kembali ke daftar kos
            </Link>
          </Button>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold tracking-tight">
                  {kos.nama_kos}
                </h2>
                <Badge variant="secondary">{KOS_TIPE_LABEL[kos.tipe]}</Badge>
              </div>
              <p className="text-muted-foreground text-sm">{kos.alamat}</p>
            </div>
            <Button asChild>
              <Link href={`/dashboard/kos/${id}/kamar/tambah`}>
                <Plus />
                Tambah Kamar
              </Link>
            </Button>
          </div>
        </div>

        {kamars.length === 0 ? (
          <Empty variant="outline">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Bed />
              </EmptyMedia>
              <EmptyTitle>Belum ada kamar</EmptyTitle>
              <EmptyDescription>
                Daftarkan kamar pertama untuk mulai menerima pemesanan.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild>
                <Link href={`/dashboard/kos/${id}/kamar/tambah`}>
                  <Plus />
                  Tambah Kamar
                </Link>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {kamars.map((kamar) => (
              <KamarCard key={kamar.id} kamar={kamar} />
            ))}
          </div>
        )}

        <Card className="bg-muted/30 border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Tentang Kos Ini</CardTitle>
            <CardDescription>{kos.kota}</CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            <p>
              Edit informasi kos (alamat, rekening, dll.) di halaman{" "}
              <Link
                href={`/dashboard/kos/${id}/edit`}
                className="text-primary underline"
              >
                Edit Kos
              </Link>
              .
            </p>
          </CardContent>
        </Card>
      </div>
    </SidebarInset>
  )
}
