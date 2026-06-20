import Link from "next/link"

import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { SidebarInset } from "@/components/ui/sidebar"
import { getDashboardStats } from "@/lib/queries/dashboard"
import { Home, BedDouble, CheckCircle2, XCircle, Plus, Building2 } from "lucide-react"

export default async function DashboardPage() {
  const stats = await getDashboardStats()
  const sudahPunyaKos = stats.totalKos > 0

  if (!sudahPunyaKos) {
    return (
      <SidebarInset>
        <SiteHeader title="Dashboard" />
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Selamat Datang</h2>
            <p className="text-muted-foreground text-sm">
              Kelola kos Anda dari dashboard ini.
            </p>
          </div>
          <div className="rounded-lg border-2 border-dashed bg-muted/30 p-12 text-center">
            <Building2 className="text-muted-foreground mx-auto size-12" />
            <h3 className="mt-4 font-semibold">Belum ada kos</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Daftarkan kos pertama Anda untuk mulai menerima pemesanan.
            </p>
            <Button asChild className="mt-4">
              <Link href="/dashboard/kos/tambah">
                <Plus />
                Daftarkan Kos Anda
              </Link>
            </Button>
          </div>
        </div>
      </SidebarInset>
    )
  }

  const cards = [
    { label: "Total Kos", value: stats.totalKos, icon: Home },
    { label: "Total Kamar", value: stats.totalKamar, icon: BedDouble },
    {
      label: "Kamar Tersedia",
      value: stats.tersedia,
      icon: CheckCircle2,
      href: `/dashboard/kos/${stats.kosId}`,
    },
    { label: "Kamar Tidak Tersedia", value: stats.tidakTersedia, icon: XCircle },
  ] as const

  return (
    <SidebarInset>
      <SiteHeader title="Dashboard" />
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Selamat Datang</h2>
          <p className="text-muted-foreground text-sm">
            Kelola kos Anda dari dashboard ini.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon
            const inner = (
              <Card className="transition-colors hover:bg-accent/50">
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                    <Icon className="size-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">{card.label}</p>
                    <p className="text-2xl font-bold">{card.value}</p>
                  </div>
                </CardContent>
              </Card>
            )
            if ("href" in card && card.href) {
              return (
                <Link key={card.label} href={card.href} className="block">
                  {inner}
                </Link>
              )
            }
            return <div key={card.label}>{inner}</div>
          })}
        </div>
      </div>
    </SidebarInset>
  )
}
