import type { KosTipe } from "@/lib/queries/kos"

export function formatRupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n)
}

export function formatRupiahCompact(n: number): string {
  if (n === 0) return "0"
  if (n >= 1_000_000_000) {
    return `${(n / 1_000_000_000).toLocaleString("id-ID", {
      maximumFractionDigits: 1,
    })}M`
  }
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toLocaleString("id-ID", {
      maximumFractionDigits: 1,
    })}jt`
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toLocaleString("id-ID", {
      maximumFractionDigits: 0,
    })}rb`
  }
  return n.toLocaleString("id-ID")
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso))
}

export function formatUkuran(p: number, l: number): string {
  return `${p.toFixed(1)} × ${l.toFixed(1)} m`
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export const KOS_TIPE_LABEL: Record<KosTipe, string> = {
  putra: "Putra",
  putri: "Putri",
  campur: "Campur",
}

export function formatDaysAgo(iso: string): string {
  const now = new Date()
  const updated = new Date(iso)
  const diffMs = now.getTime() - updated.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return "Hari ini"
  if (diffDays === 1) return "1 hari lalu"
  return `${diffDays} hari lalu`
}
