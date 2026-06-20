Status: needs-triage

> Update 2026-06-20: Commands (`updateKamarMutation`, `deleteKamarMutation`, `toggleKamarStatusMutation`) sudah ada di `lib/commands/kamar.ts` + test. UI untuk edit/toggle/delete di list kamar dan route edit page (`app/(admin)/dashboard/kos/[id]/kamar/[kamarId]/edit/page.tsx`) belum diverifikasi.

## What to build

Owner bisa mengedit, menghapus, dan toggle status manual kamar (`tersedia` ↔ `tidak_tersedia`) dari list kamar di dashboard. Toggle status pakai switch di list (optimistic update) dan form edit. Hapus kamar cascade hapus foto di storage.

## Acceptance criteria

- [ ] UI: edit kamar di `app/(admin)/dashboard/kos/[id]/kamar/[kamarId]/edit/page.tsx` (form prefill)
- [ ] UI: switch toggle status di list kamar (langsung update DB + revalidate)
- [ ] UI: tombol hapus dengan AlertDialog konfirmasi
- [ ] Submit edit → toast success → kembali ke list
- [ ] Hapus kamar → foto di storage bucket `kamar-foto` ikut terhapus
- [ ] Status `tidak_tersedia` di-filter dari query public (kecuali direct link)
- [ ] Validasi Zod sama dengan form tambah
- [ ] `updated_at` di-update saat toggle/edit (untuk hint "Diupdate X hari lalu" di public)

## Blocked by

- 03-owner-tambah-kamar-first.md (perlu data layer + list page dulu)

## Comments
