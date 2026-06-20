// Static content untuk landing page (issue 05).
// Taruh di module terpisah (bukan hardcode di JSX) supaya:
// 1. Testable (shape & kelengkapan data)
// 2. Reusable lintas section component
// 3. Copywriter-friendly — 1 file untuk review

export type KeunggulanItem = {
  image: string
  title: string
  description: string
}

export type FaqItem = {
  question: string
  answer: string
}

export const KEUNGGULAN_ITEMS: KeunggulanItem[] = [
  {
    image: "/images/keunggulan-1.png",
    title: "100% Gratis untuk Pencari Kost",
    description:
      "Telusuri kamar favoritmu tanpa biaya. Tidak ada pungutan, tidak ada komisi tersembunyi.",
  },
  {
    image: "/images/keunggulan-2.png",
    title: "Info Akurat & Detail",
    description:
      "Harga, fasilitas, dan foto kamera asli. Semua data ditampilkan apa adanya.",
  },
  {
    image: "/images/keunggulan-3.png",
    title: "Chat Langsung via WhatsApp",
    description:
      "Hubungi pemilik kost sekali klik. Tidak ada perantara, respon lebih cepat.",
  },
  {
    image: "/images/keunggulan-4.png",
    title: "Simpan Favoritmu",
    description:
      "Login untuk menyimpan kamar yang menarik. Akses kapan saja dari dasbor pribadimu.",
  },
  {
    image: "/images/keunggulan-5.png",
    title: "Update Real-time",
    description:
      "Status ketersediaan kamar selalu terkini. Tidak perlu chat dulu untuk tahu kosong atau tidak.",
  },
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Bagaimana cara mencari kamar di Super Kost?",
    answer:
      "Buka halaman Daftar Kamar, gunakan filter tipe (putra/putri/campur) dan rentang harga, lalu klik kamar untuk melihat detail lengkapnya.",
  },
  {
    question: "Apakah menggunakan Super Kost berbayar?",
    answer:
      "Tidak. Super Kost 100% gratis untuk pencari kost. Kamu hanya perlu login untuk menyimpan kamar favorit.",
  },
  {
    question: "Bagaimana cara menghubungi pemilik kost?",
    answer:
      "Pada halaman detail kamar, klik tombol Chat WhatsApp. Kamu akan diarahkan ke WhatsApp pemilik dengan pesan yang sudah terisi otomatis.",
  },
  {
    question: "Apakah data kamar dijamin akurat?",
    answer:
      "Ya. Setiap kamar dikelola langsung oleh pemilik kost yang memverifikasi data dan memperbarui status ketersediaan secara berkala.",
  },
  {
    question: "Bagaimana sistem pembayaran kost?",
    answer:
      "Pembayaran dilakukan langsung kepada pemilik kost di luar platform. Super Kost hanya membantu mempertemukanmu dengan pemilik — tidak ada transaksi pembayaran di dalam aplikasi.",
  },
  {
    question: "Saya pemilik kost, bagaimana cara mendaftarkan kos saya?",
    answer:
      "Daftar sebagai pemilik pada halaman Daftar, lengkapi profil, lalu tambahkan kos dan kamar pertama kamu dari dasbor pemilik.",
  },
]
