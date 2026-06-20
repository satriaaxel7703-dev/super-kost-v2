Status: ready-for-agent

## What to build

Guest bisa daftar akun dengan email + password dan memilih role (pencari/pemilik) saat register. Setelah login, user wajib isi profile (nama_lengkap, no_whatsapp, jenis_kelamin) — bisa dari halaman profile atau onboarding post-register. User yang sudah punya profile bisa edit kapan saja dari `/profile` (pencari) atau `/dashboard/profile` (pemilik).

## Acceptance criteria

- [ ] `/register` form: email, password, konfirmasi password, role radio group
- [ ] Submit → auto-login → redirect ke onboarding profile jika profile kosong
- [ ] Profile form: nama_lengkap (min 3), no_whatsapp (10-15 digit), jenis_kelamin (L/P), foto opsional
- [ ] Submit profile → redirect sesuai role (pencari → `/kamar`, pemilik → `/dashboard`)
- [ ] `/profile` (pencari) — bisa edit profile sendiri
- [ ] `/dashboard/profile` (pemilik) — sudah ada, verifikasi field sesuai PRD
- [ ] Validasi Zod: sesuai `lib/validations/profile.ts` (existing)
- [ ] Foto profil upload ke bucket `profile-foto`
- [ ] RLS: user hanya bisa edit profile sendiri

## Blocked by

None - can start immediately.

## Comments

> Status parsial 2026-06-20: register/login + profile owner-side done. Yang belum: profile route untuk `pencari` + foto upload flow.
