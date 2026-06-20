Status: done

## What to build

Owner bisa mendaftarkan kos-nya (nama, alamat, tipe, fasilitas umum, peraturan, rekening bank) dari dashboard. 1 kos per pemilik di-enforce via UNIQUE constraint DB.

## Acceptance criteria

- [x] Owner login → `/dashboard/kos` → form tambah kos dengan semua field sesuai PRD §7
- [x] Submit → redirect ke list kos dengan toast success
- [x] Duplicate attempt (owner sudah punya kos) → error friendly (UNIQUE constraint)
- [x] Kos muncul di list dengan badge tipe (putra/putri/campur)
- [x] Edit form prefill data existing
- [x] Validasi Zod: nama_kos min 3, rekening valid, lat/long numeric
- [x] RLS: owner A tidak bisa lihat/edit kos owner B
- [x] Location picker (Leaflet) muncul di form edit

## Blocked by

None - can start immediately.

## Comments

> Selesai 2026-06-20. File referensi: `supabase/migrations/00003_kos.sql` + `00100_kos_unique_owner.sql`, `lib/{validations,queries,commands}/kos.ts`, `components/features/dashboard/kos/`, `app/(admin)/dashboard/kos/`.
>
> Edit page (`app/(admin)/dashboard/kos/[id]/edit/page.tsx`) dibuat 2026-06-20 untuk menutup gap acceptance #5 dan #8. Validasi: `tsc --noEmit` clean, `vitest run` 56/56 passed.
