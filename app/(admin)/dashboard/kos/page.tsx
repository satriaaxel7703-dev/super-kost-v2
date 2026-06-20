import Link from "next/link"

import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { SidebarInset } from "@/components/ui/sidebar"
import { getKosByOwner } from "@/lib/queries/kos"
import { Building2, Plus } from "lucide-react"

import { KosList } from "@/components/features/dashboard/kos/list"

const SATU_KOS_TOOLTIP = "1 pemilik hanya boleh memiliki 1 kos"

export default async function KosPage() {
  const kosList = await getKosByOwner()
  const sudahPunyaKos = kosList.length > 0

  return (
    <SidebarInset>
      <SiteHeader title="Kos" />
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Daftar Kos</h2>
            <p className="text-muted-foreground text-sm">
              Kelola properti kos Anda
            </p>
          </div>
          {sudahPunyaKos ? (
            <Button
              type="button"
              disabled
              title={SATU_KOS_TOOLTIP}
              aria-disabled="true"
            >
              <Plus />
              Tambah Kos
            </Button>
          ) : (
            <Button asChild>
              <Link href="/dashboard/kos/tambah">
                <Plus />
                Tambah Kos
              </Link>
            </Button>
          )}
        </div>

        {kosList.length === 0 ? (
          <Empty variant="outline">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Building2 />
              </EmptyMedia>
              <EmptyTitle>Belum ada kos</EmptyTitle>
              <EmptyDescription>
                Daftarkan kos pertama Anda untuk mulai menerima pemesanan.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <KosList initialData={kosList} />
        )}
      </div>
    </SidebarInset>
  )
}
