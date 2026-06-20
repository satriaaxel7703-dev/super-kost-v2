Status: needs-triage

> Update 2026-06-20: Queries (`listKamarByKos`, `getKamarById`, `getKamarBySlug`, `getFeaturedKamar`, `countKamarByKos`) completed via issue 05 TDD. Validation, commands, migration, form, list page, dan tests sudah ada. Perlu verifikasi checklist AC dan test coverage.

## What to build

Owner yang sudah punya kos bisa menambah kamar pertama dari dashboard. Ini fondasi end-to-end untuk fitur kamar: data model (tabel, RLS, slug trigger), validation, queries/commands, dan UI form tambah + list sederhana. Setelah issue ini selesai, owner bisa membuat kamar dan melihatnya muncul di list.

## Acceptance criteria

- [ ] Migration `00004_kamar.sql`: tabel `kamar` sesuai PRD §7, FK ke `kos` ON DELETE CASCADE, slug UNIQUE, status check constraint
- [ ] Trigger `generate_kamar_slug` BEFORE INSERT/UPDATE: slugify nama_kamar + suffix random, handle collision
- [ ] RLS: public SELECT `status='tersedia'`, owner full access via `kos.owner_id = auth.uid()`
- [ ] Storage bucket `kamar-foto` (path: `{owner_id}/{kamar_id}/{filename}`)
- [ ] `lib/validations/kamar.ts` (Zod: nama min 3, harga > 0, ukuran > 0, foto max 10, status enum)
- [ ] `lib/queries/kamar.ts`: `listKamarByKos`, `getKamarById`, `getKamarBySlug`, `getFeaturedKamar(3)`, `countKamarByKos`
- [ ] `lib/commands/kamar.ts`: `createKamar`, `updateKamar`, `deleteKamar` (cascade hapus foto), `toggleKamarStatus`
- [ ] UI: form tambah kamar di `app/(admin)/dashboard/kos/[id]/kamar/tambah/page.tsx`
- [ ] UI: list kamar (read-only untuk issue ini) di `app/(admin)/dashboard/kos/[id]/page.tsx`
- [ ] Test: `kamar.test.ts` validations (min 6 case) + integration (min 4 case: slug auto-gen, collision, RLS, featured filter)
- [ ] `pnpm tsc --noEmit` & `pnpm test` clean

## Blocked by

None - can start immediately.

## Comments

> Follow pattern existing `kos` sebagai referensi: `supabase/migrations/00003_kos.sql`, `lib/{validations,queries,commands}/kos.ts`, `lib/storage/upload.ts`.
