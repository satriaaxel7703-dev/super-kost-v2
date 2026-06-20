import * as z from "zod"

export const kosSchema = z.object({
  nama_kos: z
    .string()
    .min(3, "Nama kos minimal 3 karakter."),
  tipe: z.union([z.enum(["putra", "putri", "campur"]), z.literal("")]),
  alamat: z
    .string()
    .min(1, "Alamat wajib diisi."),
  kota: z
    .string()
    .min(1, "Pilih kota."),
  nama_pemilik: z
    .string()
    .min(3, "Nama pemilik minimal 3 karakter."),
  wa_pemilik: z
    .string()
    .regex(/^[0-9]{10,15}$/, "Gunakan 10-15 digit angka, hanya angka."),
  latitude: z
    .string()
    .optional()
    .refine(
      (v) => !v || /^-?\d+(\.\d+)?$/.test(v),
      "Format latitude tidak valid (contoh: -6.914744)."
    ),
  longitude: z
    .string()
    .optional()
    .refine(
      (v) => !v || /^-?\d+(\.\d+)?$/.test(v),
      "Format longitude tidak valid (contoh: 107.609810)."
    ),
  rekening_bank: z
    .string()
    .min(2, "Nama bank minimal 2 karakter."),
  nomor_rekening: z
    .string()
    .regex(/^[0-9]{5,30}$/, "Gunakan 5-30 digit, hanya angka."),
  atas_nama: z
    .string()
    .min(3, "Atas nama minimal 3 karakter."),
  fasilitas_umum: z
    .array(z.string())
    .default([]),
  peraturan_lainnya: z
    .array(z.string())
    .default([]),
  // Q7 grill: foto_kos dropped — foto_kamar[1] cukup buat visual kos.
})

export type KosValues = z.infer<typeof kosSchema>

export const defaultKosValues: KosValues = {
  nama_kos: "",
  tipe: "",
  alamat: "",
  kota: "",
  nama_pemilik: "",
  wa_pemilik: "",
  latitude: "",
  longitude: "",
  rekening_bank: "",
  nomor_rekening: "",
  atas_nama: "",
  fasilitas_umum: [],
  peraturan_lainnya: [],
}
