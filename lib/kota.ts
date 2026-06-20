export const KOTA_LIST = [
  "Bandung",
  "Jakarta",
  "Jakarta Barat",
  "Jakarta Pusat",
  "Jakarta Selatan",
  "Jakarta Timur",
  "Jakarta Utara",
  "Bekasi",
  "Bogor",
  "Depok",
  "Tangerang",
  "Tangerang Selatan",
  "Semarang",
  "Surabaya",
  "Yogyakarta",
  "Malang",
  "Solo",
  "Salatiga",
  "Magelang",
  "Purwokerto",
  "Cirebon",
  "Tegal",
  "Pekalongan",
  "Kediri",
  "Madiun",
  "Gresik",
  "Sidoarjo",
  "Denpasar",
  "Mataram",
  "Kupang",
  "Medan",
  "Palembang",
  "Pekanbaru",
  "Padang",
  "Banda Aceh",
  "Lampung",
  "Jambi",
  "Bengkulu",
  "Pontianak",
  "Banjarmasin",
  "Samarinda",
  "Balikpapan",
  "Makassar",
  "Manado",
  "Palu",
  "Kendari",
  "Gorontalo",
  "Ambon",
  "Jayapura",
  "Manokwari",
] as const

export type Kota = (typeof KOTA_LIST)[number]

export function parseKotaFromAddress(address: string): Kota | null {
  if (!address) return null
  const normalized = address.toLowerCase()
  let best: Kota | null = null
  for (const candidate of KOTA_LIST) {
    const lc = candidate.toLowerCase()
    if (!normalized.includes(lc)) continue
    if (!best || candidate.length > best.length) {
      best = candidate
    }
  }
  return best
}

export type ParsedAddress = {
  alamat: string
  kota: Kota | null
}

export function parseAddressFromNominatim(
  displayName: string
): ParsedAddress {
  if (!displayName || !displayName.trim()) {
    return { alamat: "", kota: null }
  }

  const trimmed = displayName.trim()
  const kota = parseKotaFromAddress(trimmed)

  if (!kota) {
    return { alamat: trimmed, kota: null }
  }

  const lower = trimmed.toLowerCase()
  const kotaLower = kota.toLowerCase()
  const idx = lower.indexOf(kotaLower)

  if (idx <= 0) {
    return { alamat: trimmed, kota }
  }

  const before = trimmed.substring(0, idx).trim()
  const alamat = before.replace(/[,;]\s*$/, "").trim() || trimmed

  return { alamat, kota }
}

