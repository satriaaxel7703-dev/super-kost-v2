Status: ready-for-agent

## What to build

Guest bisa browse daftar kamar di `/kamar` dengan filter (tipe: putra/putri/campur, harga range: min-max, mungkin kota). Hanya kamar `status='tersedia'` yang tampil di list. Setiap item pakai `KamarCard` (akan dipakai juga di landing & saved).

## Acceptance criteria

- [ ] Route `app/kamar/page.tsx` (Server Component)
- [ ] Query: list kamar `status='tersedia'` join `kos`, dengan filter params dari URL
- [ ] `components/features/public/kamar/kamar-card.tsx` — card dengan foto pertama, nama, harga, tipe badge, nama kos, link ke detail
- [ ] Filter bar: tipe (Select), harga min-max (Input), tombol Apply + Reset
- [ ] Filter pakai URL search params (sharable, server-side)
- [ ] Empty state: ilustrasi + pesan "Tidak ada kamar yang cocok dengan filter"
- [ ] Loading state: skeleton grid
- [ ] Pagination/load more: out of scope MVP (cukup tampilkan semua)
- [ ] Mobile responsive (1 col → 2 col → 3 col)
- [ ] Component `PageFilterBar` (existing) dipakai atau di-extend

## Blocked by

- 03-owner-tambah-kamar-first.md (perlu query `listKamar` dengan filter)

## Comments

> PRD §6 menyebut "filter /tipe/harga" tapi tidak ada section spec detail (PRD terpotong di §8.14). Agent yang eksekusi perlu grill spec tambahan (apakah ada filter kota,排序 options, dsb) sebelum implementasi.
