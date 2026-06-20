import * as z from "zod"

// Q5 grill: 4 field wajib — all required. Uses string + regex/required
// rather than refine to keep the inferred type as `string` (Zod 4 narrows
// the type with refine). The form's empty default is a valid string; the
// regex rejects "" so user must fill in a value.
export const profileSchema = z.object({
  nama_lengkap: z
    .string()
    .min(3, "Nama minimal 3 karakter."),
  no_whatsapp: z
    .string()
    .min(1, "Nomor WhatsApp wajib diisi.")
    .regex(/^[0-9]{10,15}$/, "Gunakan 10-15 digit, hanya angka."),
  role: z.enum(["pencari", "pemilik"], "Role harus 'pencari' atau 'pemilik'."),
  jenis_kelamin: z
    .string()
    .regex(/^[LP]$/, "Pilih jenis kelamin."),
})

export type ProfileValues = z.infer<typeof profileSchema>

export const defaultProfileValues: ProfileValues = {
  nama_lengkap: "",
  no_whatsapp: "",
  role: "pencari",
  jenis_kelamin: "",
}
