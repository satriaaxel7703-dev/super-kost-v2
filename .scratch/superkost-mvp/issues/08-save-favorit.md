Status: ready-for-agent

## What to build

User dengan role `pencari` (login) bisa save/unsave kamar lewat icon love di `KamarCard`. Halaman `/saved` menampilkan list kamar yang di-save. Migration tabel `saved_kamar` (FK profile + kamar, unique `(user_id, kamar_id)`, RLS user CRUD sendiri). Command `toggleSavedKamar(kamarId)` untuk add/remove.

## Acceptance criteria

- [ ] Migration `saved_kamar` (FK profile + kamar, UNIQUE `(user_id, kamar_id)`, RLS: user CRUD own)
- [ ] `lib/queries/saved-kamar.ts`: `listSavedKamarByUser(userId)` (join kamar + kos), `isKamarSaved(userId, kamarId)`
- [ ] `lib/commands/saved-kamar.ts`: `toggleSavedKamar(kamarId)` (return new state)
- [ ] UI: `SaveButton` (client component) di `KamarCard` — icon Love (lucide) filled/outline sesuai state
- [ ] Optimistic update + revalidate
- [ ] Route `app/saved/page.tsx` (Server Component) — list saved kamar, redirect ke `/login` jika belum auth
- [ ] Empty state: "Belum ada kamar yang di-save" + CTA ke `/kamar`
- [ ] Tidak ada di landing page `Kamar Pilihan` (yang muncul di landing selalu kamar terbaru, bukan saved)
- [ ] SaveButton hidden untuk guest di `/kamar` (atau show tapi click → redirect login)

## Blocked by

- 07-public-kamar-detail.md (perlu `KamarCard` untuk tambah icon)

## Comments

> Pertanyaan untuk di-grill: apakah guest boleh lihat love icon (klik → login redirect) atau hide total? Default: hide untuk guest.
