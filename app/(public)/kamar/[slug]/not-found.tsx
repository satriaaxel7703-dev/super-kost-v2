import Link from "next/link"
import { SearchX } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function KamarNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
      <SearchX className="text-muted-foreground mb-4 size-16" />
      <h1 className="mb-2 text-2xl font-bold">Kamar tidak ditemukan</h1>
      <p className="text-muted-foreground mb-8 text-sm">
        Kamar yang kamu cari mungkin sudah dihapus atau slug-nya salah. Coba
        cek daftar kamar yang tersedia.
      </p>
      <Button asChild>
        <Link href="/kamar">Lihat Semua Kamar</Link>
      </Button>
    </div>
  )
}
