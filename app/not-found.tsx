import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function GlobalNotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold tracking-tight">404</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Halaman yang kamu cari tidak ditemukan.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Kembali ke Beranda</Link>
      </Button>
    </div>
  )
}
