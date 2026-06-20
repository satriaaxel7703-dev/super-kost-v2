Status: done

## What to build

Owner yang login ke `/dashboard` melihat stat cards ringkasan: total kos (1, karena UNIQUE per owner), total kamar, kamar tersedia, kamar tidak tersedia. Query `countKamarByKos(kosId)` sudah dibuat di issue 03 — tinggal consume di UI.

## Acceptance criteria

- [x] Update `app/(admin)/dashboard/page.tsx` (Server Component)
- [x] 4 stat cards: Total Kos, Total Kamar, Kamar Tersedia, Kamar Tidak Tersedia
- [x] Pakai shadcn `Card` dengan icon (lucide: `Home`, `BedDouble`, `CheckCircle2`, `XCircle`)
- [x] Data di-fetch server-side, no client loading state needed
- [x] Empty state (owner belum punya kos): tampilkan CTA "Daftarkan Kos Anda" + 3 stat cards kamar hidden
- [x] Klik stat card "Kamar Tersedia" → `/dashboard/kos/[id]` (filtered ke tersedia)
- [x] Mobile responsive (1 col → 2 col → 4 col)
- [ ] Animated count-up (optional, motion/react) — skip

## Blocked by

- 03-owner-tambah-kamar-first.md (perlu `countKamarByKos` query)

## Comments

2026-06-20 — Diimplementasi dengan TDD. Query `getDashboardStats` di `lib/queries/dashboard.ts`, 4 unit test, update page dengan 4 stat cards + empty state. Animated count-up skip (opsional).
