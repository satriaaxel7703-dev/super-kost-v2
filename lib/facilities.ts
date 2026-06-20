import {
  Archive,
  Armchair,
  Bath,
  Bed,
  Bike,
  BookOpen,
  Car,
  ChefHat,
  Clock,
  CupSoda,
  Dog,
  Droplets,
  Fan,
  Flame,
  Refrigerator,
  Shield,
  Snowflake,
  Square,
  Trash2,
  Tv,
  UserPlus,
  Video,
  WashingMachine,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react"

export type FacilityPreset = {
  label: string
  icon: LucideIcon
  category: string
}

export const FASILITAS_UMUM_PRESET: readonly FacilityPreset[] = [
  { label: "WiFi", icon: Wifi, category: "Konektivitas" },
  { label: "AC", icon: Snowflake, category: "Kenyamanan" },
  { label: "TV", icon: Tv, category: "Kenyamanan" },
  { label: "Kulkas", icon: Refrigerator, category: "Kenyamanan" },
  { label: "Dispenser", icon: CupSoda, category: "Kenyamanan" },
  { label: "Parkir Motor", icon: Bike, category: "Parkir" },
  { label: "Parkir Mobil", icon: Car, category: "Parkir" },
  { label: "Dapur Bersama", icon: ChefHat, category: "Area Umum" },
  { label: "Laundry", icon: WashingMachine, category: "Area Umum" },
  { label: "CCTV", icon: Video, category: "Keamanan" },
  { label: "Satpam 24 Jam", icon: Shield, category: "Keamanan" },
  { label: "Generator", icon: Zap, category: "Utilitas" },
] as const

export const PERATURAN_PRESET: readonly FacilityPreset[] = [
  { label: "Dilarang bawa hewan", icon: Dog, category: "Umum" },
  { label: "Tidak boleh masak di kamar", icon: ChefHat, category: "Umum" },
  {
    label: "Tamu menginap harus lapor",
    icon: UserPlus,
    category: "Tamu & Waktu",
  },
  { label: "Jam malam maksimal 23:00", icon: Clock, category: "Tamu & Waktu" },
  { label: "Sampah keluar sendiri", icon: Trash2, category: "Kebersihan" },
] as const

export const FASILITAS_KAMAR_PRESET: readonly FacilityPreset[] = [
  { label: "Kasur", icon: Bed, category: "Tidur" },
  { label: "Lemari", icon: Archive, category: "Furniture" },
  { label: "Meja", icon: Square, category: "Furniture" },
  { label: "Kursi", icon: Armchair, category: "Furniture" },
  { label: "AC", icon: Snowflake, category: "Kenyamanan" },
  { label: "Kipas Angin", icon: Fan, category: "Kenyamanan" },
  { label: "TV", icon: Tv, category: "Hiburan & Listrik" },
  { label: "WiFi", icon: Wifi, category: "Hiburan & Listrik" },
  { label: "Kulkas Mini", icon: Refrigerator, category: "Hiburan & Listrik" },
] as const

export const FASILITAS_KM_PRESET: readonly FacilityPreset[] = [
  { label: "Kloset Duduk", icon: Bath, category: "Sanitasi" },
  { label: "Kloset Jongkok", icon: Bath, category: "Sanitasi" },
  { label: "Wastafel", icon: Droplets, category: "Sanitasi" },
  {
    label: "Shower Air Dingin",
    icon: Droplets,
    category: "Air & Kenyamanan",
  },
  {
    label: "Shower Air Panas",
    icon: Flame,
    category: "Air & Kenyamanan",
  },
  { label: "Cermin", icon: Square, category: "Air & Kenyamanan" },
] as const

const ALL_PRESETS: readonly FacilityPreset[] = [
  ...FASILITAS_UMUM_PRESET,
  ...PERATURAN_PRESET,
  ...FASILITAS_KAMAR_PRESET,
  ...FASILITAS_KM_PRESET,
]

const PRESET_ICON_MAP: ReadonlyMap<string, LucideIcon> = new Map(
  ALL_PRESETS.map((p) => [p.label, p.icon])
)

const KEYWORD_ICON_RULES: ReadonlyArray<[RegExp, LucideIcon]> = [
  [/\b(wifi|internet)\b/i, Wifi],
  [/\b(ac|air\s*condition|kulkas\s*mini)\b/i, Snowflake],
  [/\b(kasur|bed)\b/i, Bed],
  [/\b(lemari|wardrobe)\b/i, Archive],
  [/\b(meja|desk)\b/i, BookOpen],
  [/\b(parkir|parking|motor)\b/i, Car],
  [/\b(dapur|kitchen)\b/i, ChefHat],
  [/\b(laundry|cuci)\b/i, ChefHat],
  [/\b(kamar\s*mandi|bath|toilet)\b/i, Bath],
  [/\b(water\s*heater|air\s*panas)\b/i, Flame],
  [/\b(tv|television)\b/i, Tv],
]

const FALLBACK_ICON: LucideIcon = Square

export function getFacilityIcon(label: string): LucideIcon {
  const presetIcon = PRESET_ICON_MAP.get(label)
  if (presetIcon) return presetIcon

  for (const [pattern, icon] of KEYWORD_ICON_RULES) {
    if (pattern.test(label)) return icon
  }

  return FALLBACK_ICON
}
