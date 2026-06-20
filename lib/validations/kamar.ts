import * as z from "zod"

export const KAMAR_STATUS = ["tersedia", "tidak_tersedia"] as const

export const kamarSchema = z.object({
  nama_kamar: z
    .string()
    .min(3, "Nama kamar minimal 3 karakter."),
  harga: z.coerce
    .number({ message: "Harga wajib diisi angka." })
    .int("Harga harus bilangan bulat.")
    .positive("Harga harus lebih dari 0."),
  ukuran_panjang: z.coerce
    .number({ message: "Ukuran panjang wajib diisi angka." })
    .positive("Ukuran panjang harus lebih dari 0."),
  ukuran_lebar: z.coerce
    .number({ message: "Ukuran lebar wajib diisi angka." })
    .positive("Ukuran lebar harus lebih dari 0."),
  include_listrik: z
    .boolean()
    .default(false),
  fasilitas_kamar: z
    .array(z.string())
    .default([]),
  fasilitas_km: z
    .array(z.string())
    .default([]),
  deskripsi: z
    .string()
    .min(1, "Deskripsi wajib diisi."),
  status: z
    .enum(KAMAR_STATUS, "Status harus 'tersedia' atau 'tidak_tersedia'.")
    .default("tersedia"),
  foto_kamar: z
    .array(z.string())
    .max(10, "Maksimal 10 foto kamar.")
    .default([]),
})

export type KamarValues = z.infer<typeof kamarSchema>

export const defaultKamarValues: KamarValues = {
  nama_kamar: "",
  harga: 0,
  ukuran_panjang: 0,
  ukuran_lebar: 0,
  include_listrik: false,
  fasilitas_kamar: [],
  fasilitas_km: [],
  deskripsi: "",
  status: "tersedia",
  foto_kamar: [],
}
