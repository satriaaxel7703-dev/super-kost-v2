# PRD: SuperKost — Platform Manajemen Kost Digital

> **Stack:** Next.js 16 + shadcn/ui Radix + Supabase (PostgreSQL + Auth + Storage)
> **Target:** Portfolio project + production-ready foundations
> **Last updated:** 2026-06-20

---

## 1. Executive Summary

SuperKost adalah web app katalog kost yang mempertemukan **Pencari Kost** (browse, save favorit) dengan **Pemilik Kost** (kelola 1 kos & kamar) dalam satu platform. Built with Next.js 16 App Router, Supabase as BaaS, shadcn/ui Radix, dan Tailwind v4. Target: <3 detik di 4G, mobile-first.

---

## 2. Problem Statement

Mencari kost di Indonesia masih manual & fragmentasi. Pencari harus buka satu-satu iklan di marketplace umum, chat pemilik, tanya detail — baru tau harganya cocok. Pemilik mengelola booking & pembayaran secara manual (buku, WA pribadi) — rawan salah catat.

**SuperKost** menjembatani: pencari browse + booking dalam platform, pemilik punya dashboard untuk manage kamar & verifikasi pembayaran.

---

## 3. Goals & Non-goals

**Goals:**

- Pencari menemukan kamar dalam <3 langkah (browse → detail → save favorit)
- Pemilik manage 1 kos & kamar dari dashboard tanpa catatan manual
- Data kos & kamar akurat via database
- Toggle status kamar manual yang reliable (dengan hint "Diupdate X hari lalu")

**Non-goals:**

- Booking & payment flow — di luar scope MVP (katalog + save favorit saja)
- In-app chat (WA tetap medium utama)
- Multi-kos per pemilik (1 Kos per Pemilik — DB-level UNIQUE)
- Rating & review sistem
- Notifikasi push atau email

---

## 4. Target Audience

### Pencari Kost (18–30 th)

Mahasiswa rantau, karyawan baru, fresh graduate. Prioritas: Harga → Fasilitas → Lokasi. Aktif pakai smartphone & WA. Pain: capek tanya satu-satu, info tidak lengkap, foto tipuan.

### Pemilik Kost (35–60 th)

Pengelola 1 kos. Bisa WA, mungkin bisa upload foto — **bukan power user**. Pain: ribet ngecek kamar yang masih kosong, lupa update status kamar.

---

## 5. User Stories

|   ID   | User Story                                                                               | Prio |
| :----: | ---------------------------------------------------------------------------------------- | :--: |
| US-01  | Sebagai pemilik, daftarkan kos (nama, alamat, tipe, fasilitas)                           |  P0  |
| US-02  | Sebagai pemilik, CRUD kamar & toggle status manual tersedia/tidak_tersedia               |  P0  |
| US-07  | Sebagai pemilik, lihat ringkasan dashboard (count kos, count kamar)                      |  P2  |
| US-08  | Sebagai guest, daftar akun (email + password, pilih role)                                |  P0  |
| US-09  | Sebagai guest, isi profil (nama, WA, jenis kelamin)                                      |  P0  |
| US-10  | Sebagai guest, lihat daftar kamar + harga tanpa login                                    |  P0  |
| US-10a | Sebagai guest, lihat landing page informatif (hero, keunggulan, kamar pilihan, FAQ, CTA) |  P0  |
| US-11  | Sebagai guest, lihat detail kamar (foto, fasilitas, aturan, lokasi)                      |  P0  |
| US-12  | Sebagai pencari, save/unsave kamar (icon love)                                           |  P1  |
| US-16  | Sebagai pencari/pemilik, edit profil kapan saja                                          |  P2  |

---

## 6. Scope

### In Scope (MVP)

**Public:** Landing di `/` (lihat §8 untuk spec detail), daftar kamar (filter /tipe/harga) di `/kamar`, detail kamar di `/kamar/[slug]` — 2-column layout: kiri = 11 section (Header, Slider foto, Tentang, Spesifikasi, Fasilitas Kamar, Fasilitas KM, Peraturan, Fasilitas Umum, Slider Similar, Lokasi, Kontak) + Leaflet map; kanan = sticky info card (harga, status badge + "Diupdate X hari lalu", tombol Chat WA).

**Auth:** Register/login email+password (pilih role saat register), profile 3 field wajib (nama, WA, jenis_kelamin), foto opsional.

**User (Logged In):** Halaman `/profile` dan `/saved` (save/unsave kamar).

**Admin (Pemilik):** Dashboard stat cards (count kos, count kamar tersedia/tidak), CRUD Kos (1 per pemilik, DB UNIQUE owner_id), CRUD Kamar + upload foto (max 10) + toggle status manual (switch di list & form edit). Kamar `tidak_tersedia` di-filter dari public listing tapi tetap bisa diakses via direct link dengan badge + timestamp "Diupdate X hari lalu".

**Data & Infra:** 4 tabel (profile, kos, kamar, saved_kamar) + kolom `kamar.slug` (UNIQUE) + trigger `generate_kamar_slug` + RLS di semua tabel + 2 Storage bucket (kamar-foto, profile-foto) + Leaflet/OSM. Tanpa RPC, tanpa trigger auto-flip (status kamar manual).

### Out of Scope (Post-MVP)

In-app chat, payment gateway, multi-kos per pemilik, rating/review, kalender availability realtime, notifikasi push/email, AI deskripsi, diskon durasi, booking & payment flow.

---

## 7. Database Schema (4 Tabel)

### profile

| Kolom         | Type                      | Keterangan                                                           |
| ------------- | ------------------------- | -------------------------------------------------------------------- |
| id            | uuid pk                   | FK → auth.users.id                                                   |
| role          | text not null             | pencari / pemilik                                                    |
| nama_lengkap  | text                      | Nullable di DB; NOT NULL enforced via Zod di app layer (≥ 3 chars)   |
| no_whatsapp   | text                      | Nullable di DB; NOT NULL enforced via Zod di app layer (10-15 digit) |
| jenis_kelamin | text not null             | L / P                                                                |
| foto_url      | text                      | Opsional                                                             |
| created_at    | timestamptz default now() |                                                                      |
| updated_at    | timestamptz default now() |                                                                      |

### kos

| Kolom             | Type                      | Keterangan             |
| ----------------- | ------------------------- | ---------------------- |
| id                | uuid pk                   |                        |
| owner_id          | uuid not null             | FK → auth.users.id     |
| nama_kos          | text not null             | Min 3 chars            |
| tipe              | text not null             | putra / putri / campur |
| alamat            | text not null             |                        |
| latitude          | numeric(9,6)              | Opsional               |
| longitude         | numeric(9,6)              | Opsional               |
| nama_pemilik      | text not null             | Auto-fill dari Profile |
| wa_pemilik        | text not null             | 10-15 digit            |
| rekening_bank     | text not null             | Nama bank              |
| nomor_rekening    | text not null             | 5-30 digit             |
| atas_nama         | text not null             | Min 3 chars            |
| fasilitas_umum    | text[] not null           | Default {}             |
| peraturan_lainnya | text[] not null           | Default {}             |
| created_at        | timestamptz default now() |                        |
| updated_at        | timestamptz default now() |                        |

### kamar

| Kolom           | Type                      | Keterangan                                                                                        |
| --------------- | ------------------------- | ------------------------------------------------------------------------------------------------- |
| id              | uuid pk                   |                                                                                                   |
| kos_id          | uuid not null             | FK → kos.id                                                                                       |
| nama_kamar      | text not null             |                                                                                                   |
| harga           | bigint not null           | > 0                                                                                               |
| ukuran_panjang  | numeric(5,2) not null     | > 0                                                                                               |
| ukuran_lebar    | numeric(5,2) not null     | > 0                                                                                               |
| include_listrik | boolean                   | Default false                                                                                     |
| fasilitas_kamar | text[]                    | Default {}                                                                                        |
| fasilitas_km    | text[]                    | Default {}                                                                                        |
| foto_kamar      | text[]                    | max 10 divalidasi app-level (Zod)                                                                 |
| slug            | text not null unique      | Untuk URL `/kamar/[slug]` — di-generate via trigger                                               |
| deskripsi       | text not null             |                                                                                                   |
| status          | text not null             | tersedia / tidak_tersedia; default 'tersedia'; toggle manual oleh owner (tanpa trigger auto-flip) |
| created_at      | timestamptz default now() |                                                                                                   |
| updated_at      | timestamptz default now() | Dipakai untuk display "Diupdate X hari lalu"                                                      |

### saved_kamar

| Kolom      | Type                      | Keterangan      |
| ---------- | ------------------------- | --------------- |
| id         | uuid pk                   |                 |
| user_id    | uuid not null             | FK → profile.id |
| kamar_id   | uuid not null             | FK → kamar.id   |
| created_at | timestamptz default now() |                 |

---

## 8. Landing Page Specification

Halaman utama `/` — entry point untuk guest, memperkenalkan platform dan mendorong visitor untuk browse kamar.

### 8.1 Goal & Metrics

- **Primary metric:** Click-through rate (CTR) ke `/kamar` dari CTA "Cari Kamar Sekarang"
- **Secondary metrics:** Scroll depth, FAQ expansion count, klik "Lihat semua" di section Kamar Pilihan

### 8.2 User Story

US-10a (P0): Sebagai guest, saya melihat landing page informatif dengan hero, value proposition, kamar pilihan, FAQ, dan CTA — sehingga saya paham platform dan termotivasi untuk browse kamar.

### 8.3 Section Breakdown (top → bottom)

|  #  | Section       | Tujuan                        | Key Component                                |
| :-: | ------------- | ----------------------------- | -------------------------------------------- |
|  1  | Hero          | Headline + CTA utama          | Background image + h1 + subheadline + button |
|  2  | Keunggulan    | Value proposition (5 benefit) | Bento grid (6-col) shadcn Card + image       |
|  3  | Kamar Pilihan | Social proof, latest listings | 3-col grid + tombol "Lihat semua"            |
|  4  | FAQ           | Jawab keraguan umum           | shadcn Accordion                             |
|  5  | CTA           | Final conversion push         | Background image + overlay + button          |
|  6  | Footer        | Branding + copyright          | Logo + brand + tahun dinamis                 |

### 8.4 Layout Rules

- **Container width:** `max-w-6xl` (72rem / 1152px)
- **Section padding:** `py-12 sm:py-16` (vertical) + `px-4` (horizontal)
- **Background:** `bg-background` (default, semua section konsisten)

### 8.5 Keunggulan (Bento Grid)

- Total items: **5**
- Grid: `grid-cols-1 sm:grid-cols-2 md:grid-cols-6`
- **Row 1:** 2 items, masing-masing `md:col-span-3` (= 3+3)
- **Row 2:** 3 items, masing-masing `md:col-span-2` (= 2+2+2)
- Setiap item: shadcn `Card` dengan **image (3:2 aspect, `object-cover`) di atas** + `CardHeader` (title + description). Card pakai `overflow-hidden pt-0` agar image menyentuh top edge. Hover opsional: image scale 1 → 1.05 (transition 500ms). Assets: 5 image di `/public/images/keunggulan-{1..5}.png`.

### 8.6 Kamar Pilihan

- Items: 3 kamar terbaru dari semua kos (query `getFeaturedKamar(3)`)
- Grid: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`
- Tombol "Lihat semua" → `/kamar`
  - **Desktop:** di header section (right-aligned)
  - **Mobile:** di bawah grid (center)
- **Empty state:** section tidak render (`return null`) jika tidak ada kamar

### 8.7 FAQ

- Component: shadcn `Accordion` (`type="single"`, `collapsible`)
- Default open: FAQ pertama
- Items: 5–6 FAQ statis (copy di-hardcode di komponen)
- Topik: cara pakai, biaya, kontak WA, verifikasi, sistem pembayaran

### 8.8 CTA

- Component: section dengan background image + dark overlay
- Konten: badge kecil + headline + subheadline + button "Cari Kamar Sekarang" → `/kamar`
- Background image: hover scale 1 → 1.05 (subtle, 0.7s ease)

### 8.9 Footer

- Layout: flex row (mobile: column, centered)
- Konten: logo + brand name "Super Kost" (kiri) + copyright (kanan, dengan tahun dinamis `{new Date().getFullYear()}`)
- Tidak ada nav link (nav sudah ada di topnav)

### 8.10 Responsive Breakpoint

| Breakpoint          | Behavior                                                             |
| ------------------- | -------------------------------------------------------------------- |
| < 640px (mobile)    | Single column; Keunggulan 1-col; Kamar Pilihan 1-col; FAQ full-width |
| 640–1024px (tablet) | Keunggulan 2-col; Kamar Pilihan 2-col                                |
| ≥ 1024px (desktop)  | Layout penuh sesuai spec (Keunggulan bento, Kamar Pilihan 3-col)     |

### 8.11 Animations

- **Hero:** fade-in stagger pada h1, subheadline, button (animasi masuk, bukan scroll)
- **Section lain** (Keunggulan, Kamar Pilihan, FAQ, CTA): `whileInView` dengan stagger container, `viewport={{ once: true }}` (trigger sekali)
- **CTA background:** hover scale 1 → 1.05
- **Library:** `motion/react` (Framer Motion successor)

### 8.12 Performance

- Target: <3 detik di 4G (sesuai §1)
- Hero image: `priority` (LCP optimization)
- Kamar Pilihan images: lazy load (default Next.js behavior)
- Animations: trigger sekali (`viewport={{ once: true }}`)

### 8.13 Acceptance Criteria

- [ ] Semua 6 section render di desktop (≥1024px) dan mobile (375px)
- [ ] Container `max-w-6xl` di setiap section
- [ ] Bento grid Keunggulan: 2 top (`col-span-3`) + 3 bottom (`col-span-2`)
- [ ] Keunggulan card: image (3:2, `object-cover`) + `CardHeader` (title + description); 5 image assets di `/public/images/keunggulan-{1..5}.png`
- [ ] Kamar Pilihan: 3-col grid + tombol "Lihat semua" berfungsi ke `/kamar`
- [ ] FAQ: minimal 5 item, Accordion single collapsible
- [ ] CTA button: link ke `/kamar`
- [ ] Footer: tahun dinamis, logo + brand "Super Kost"
- [ ] Lighthouse Performance score ≥ 90
- [ ] Mobile responsive test di 375px viewport

### 8.14 Out of Scope

- A/B testing variant
- Personalisasi per visitor
- Video hero / background video
- Parallax / scroll-triggered video
- Newsletter signup
- Testimonial section
- Pricing section (tidak relevan — katalog gratis)
- Multi-bahasa (i18n)
