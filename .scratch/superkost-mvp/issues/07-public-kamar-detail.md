Status: ready-for-human

## What to build

Guest yang klik kamar di `/kamar` landing di `/kamar/[slug]` — halaman detail dengan 2-column layout: kiri = 11 section (Header, Slider foto, Tentang, Spesifikasi, Fasilitas Kamar, Fasilitas KM, Peraturan, Fasilitas Umum, Slider Similar, Lokasi, Kontak) + Leaflet map; kanan = sticky info card (harga, status badge, hint "Diupdate X hari lalu", tombol "Chat WA"). Kamar `tidak_tersedia` tetap bisa diakses via direct link dengan badge khusus.

## Acceptance criteria

- [x] Route `app/(public)/kamar/[slug]/page.tsx` — `generateMetadata` untuk SEO (title, description, OG image)
- [x] Query `getKamarBySlug(slug)` join `kos` — sudah ada, di-expand dengan 6 field kos tambahan
- [x] 2-column layout: kiri konten scroll, kanan sticky card (`lg:grid-cols-[1fr_360px]`)
- [x] Slider foto: shadcn Carousel (embla-carousel) dengan thumbnail strip
- [x] Semua 11 section ter-render dengan data dari query
- [x] Leaflet map (OpenStreetMap) — dynamic import, read-only marker, link Google Maps
- [x] Sticky info card: `formatRupiah`, badge status, `formatDaysAgo`, tombol "Chat WA" via `wa.me`
- [x] Kamar `tidak_tersedia`: warning banner amber + tombol disabled "Tanya Ketersediaan"
- [x] Slider Similar: same kos dulu, fallback tipe+kota — max 3
- [x] Mobile responsive: 1 col, `InfoCardMobile` bottom bar + bottom sheet detail
- [x] Image optimization: Next/Image dengan `sizes` prop

## TDD

- [x] Unit test `getSimilarKamar` (7 test cases: same kos, fallback, empty, error handling, mapping)
- [x] Unit test `formatDaysAgo` (5 test cases: Hari ini, 1 hari, X hari, edge case)
- [x] Hasil: 137 tests pass, 0 typecheck errors

## Files changed

| File | Perubahan |
|------|-----------|
| `lib/format.ts` | + `formatDaysAgo()` |
| `lib/queries/kamar.ts` | Expand `KamarWithKos` (tambah 6 kos field), update `getKamarBySlug` join, + `getSimilarKamar()`, + `mapKamarWithKos()` |
| `components/ui/carousel.tsx` | shadcn Carousel (baru) |
| `components/features/public/kamar/kamar-slider.tsx` | Baru — photo slider + thumbnail |
| `components/features/public/kamar/info-card.tsx` | Baru — sticky card desktop + bottom bar mobile |
| `components/features/public/kamar/detail-map.tsx` | Baru — Leaflet read-only map |
| `components/features/public/kamar/similar-kamar.tsx` | Baru — similar kamar carousel |
| `components/features/public/kamar/detail-page.tsx` | Baru — komposisi 11 section server component |
| `components/features/public/kamar/index.ts` | Barrel export diperbarui |
| `app/(public)/kamar/[slug]/page.tsx` | Baru — route + `generateMetadata` |
| `app/(public)/kamar/[slug]/loading.tsx` | Baru — skeleton loading |
| `app/(public)/kamar/[slug]/not-found.tsx` | Baru — 404 page |
| `tests/unit/lib/format.test.ts` | Baru — test `formatDaysAgo` |
| `tests/unit/lib/queries/kamar.test.ts` | + test `getSimilarKamar` |

## Blocked by

- ~~03-owner-tambah-kamar-first.md~~ (sudah selesai)
- ~~06-public-kamar-list.md~~ (sudah selesai)

## Comments

> PRD §6 spec lengkap untuk detail page tapi PRD terpotong — section breakdown ada di §6 tapi tidak ada §9. Agent perlu grill spec tambahan: thumbnail carousel, similar kamar logic, exact button text untuk unavailable state.

> **Resolusi:** thumbnails pakai strip di bawah carousel (shadcn Carousel + scrollTo), similar kamar pakai same-kos-first fallback tipe+kota, button text untuk unavailable jadi "Tanya Ketersediaan" dengan WA link tetap aktif.
