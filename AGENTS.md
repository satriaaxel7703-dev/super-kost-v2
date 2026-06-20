<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

Project ini pakai **Next.js 16** — ada breaking changes dari training data. Baca guide yang relevan di `node_modules/next/dist/docs/` sebelum nulis kode. Perhatiin deprecation notices.

Yang penting untuk Next.js 16:

- Middleware ditulis di **`proxy.ts`** di root project. **Jangan** bikin `middleware.ts`.
- Server Actions body size limit diset di `next.config.ts` (`experimental.serverActions.bodySizeLimit`). Saat ini `"3mb"` — cukup untuk upload foto kamar max 10.
- React 19: pakai `useActionState` (bukan `useFormState` yang sudah deprecated).

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:language-rules -->

# Bahasa

Selalu gunakan **bahasa Indonesia** dalam semua respons dan komunikasi dengan user. English hanya dipakai untuk: nama file, kode, identifier teknis, nama package/library, dan istilah yang gak ada padanannya. `<html lang="id">` sudah di-set di `app/layout.tsx`.

<!-- END:language-rules -->

<!-- BEGIN:frontend-cheatsheet -->

# Frontend cheatsheet

- **Server Component by default.** Tambah `"use client"` cuma kalau butuh state/effect/event.
- **Form pattern:** `react-hook-form` + `zodResolver(schema)` dari `lib/validations/` + shadcn `<Form>`. Toast feedback pakai `sonner` (`toast.success` / `toast.error`).
- **shadcn lookup:** pakai `shadcn` MCP tool — jangan hardcode component, search dulu. Primitives yang sudah ada di `components/ui/`: `alert-dialog`, `avatar`, `badge`, `button`, `card`, `dialog`, `dropdown-menu`, `empty`, `field`, `form`, `input`, `label`, `radio-group`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `sonner`, `tabs`, `toggle`, `tooltip`.
- **Tailwind v4:** gak ada `tailwind.config.js`; tokens di `app/globals.css` via `@theme`. Pakai `cn()` dari `@/lib/utils` untuk merge class.
- **Variant:** `cva` di `components/ui/*` (lihat `button.tsx` sebagai referensi). Ikutin variant yang udah ada, jangan bikin baru tanpa alasan.
- **Dialog vs Sheet:** Dialog untuk konfirmasi/form pendek di desktop, Sheet untuk mobile-first atau list panjang.
- **Radix import:** `import { ... } from "radix-ui"` (project pakai `radix-ui@1.5.0`, bukan `@radix-ui/react-*`).
- **Map:** Leaflet + `react-leaflet` dengan tile OpenStreetMap (sudah di-whitelist di `next.config.ts`).
- **Path alias:** lihat `components.json` & `tsconfig.json`. Singkatnya: `@/components`, `@/lib`, `@/components/ui`, `@/hooks` (root, bawaan shadcn), `@/lib/hooks` (custom hooks).

<!-- END:frontend-cheatsheet -->

<!-- BEGIN:conventions -->

# Conventions

## Data Access

Tiga layer, urut dari luar ke dalam:

1. **`lib/queries/`** — DAL READ, return typed result, no auth.
2. **`lib/commands/`** — DAL WRITE (pure mutation). File dengan `'use server'` di top bisa dipake langsung sebagai Server Action yang reusable lintas component.
3. **`lib/supabase/`** — client/server/proxy factory (satu sumber koneksi).

Pola pemanggilan:

- Server Component → panggil `queries/`.
- Reusable write action (gak depend UI) → taruh di `lib/commands/<entity>.ts`.
- UI-coupled form submit (depend form schema / state UI / revalidate path spesifik) → taruh di `components/features/<domain>/<subdomain>/actions.ts`, di situ panggil mutation dari `lib/commands/` lalu tambahin auth + revalidate.

Selalu return `ActionState` typed (discriminated union `{ ok: true, ... } | { ok: false, error }`). Pattern type guard di `lib/hooks/use-form-action.ts` (`FormActionResult`, `isFormActionOk`, `isFormActionError`).

## RLS

Semua tabel Supabase wajib punya Row Level Security. Jangan query langsung dengan service role dari client component.

## Server Actions

- File dengan `'use server'` di top.
- Lokasi (lihat "Data Access" di atas untuk detail):
  - `lib/commands/<entity>.ts` — pure mutation, no UI dep, no revalidate.
  - `components/features/<domain>/<subdomain>/actions.ts` — wrapper auth + revalidate + delegasi ke `commands/`.
- Auth check pakai helper dari `lib/supabase/server` (return discriminated union `{ ok, userId } | { ok: false, error }`, mis. `requirePemilik()`).
- Setelah write yang mengubah UI: `revalidatePath()` untuk route yang berubah.

## Component naming

`features/<domain>/<subdomain>/<role>.tsx` (mis. `features/dashboard/kos/form.tsx`, `features/dashboard/kos/list.tsx`, `features/public/kamar/detail.tsx`). Subdomain nullable untuk domain sederhana (mis. `features/dashboard/profile/form.tsx`). Satu component = satu file. Barrel export opsional via `index.tsx` di level yang sama.

## Path alias

| Alias             | Path             | Isi                                                                  |
| ----------------- | ---------------- | -------------------------------------------------------------------- |
| `@/components`    | `components/`    | Semua component                                                      |
| `@/components/ui` | `components/ui/` | shadcn primitives                                                    |
| `@/lib`           | `lib/`           | DAL, helpers, validations, storage                                   |
| `@/lib/hooks`     | `lib/hooks/`     | Custom hooks (`use-file-upload`, `use-form-action`, `use-nominatim`) |
| `@/hooks`         | `hooks/` (root)  | Hook bawaan shadcn (`use-mobile`)                                    |
| `@/ui`            | `components/ui/` | Alias shadcn                                                         |

Definisi ada di `components.json` (aliases) & `tsconfig.json` (`paths: { "@/*": ["./*"] }`).

## Testing

- **Runner:** Vitest (`npm run test`, `npm run test:run`, `npm run test:watch`).
- **DB integration:** PGlite (`@electric-sql/pglite`) — Postgres in-process, gak perlu Supabase live. Schema test berjalan di `tests/integration/schema.test.ts`.
- **Struktur:** `tests/{unit,integration,helpers}`. Helper setup di `tests/helpers/{db,setup}.ts`.
- **Lokasi unit test:** mirror path source di `tests/unit/`. Contoh: `lib/commands/kos.ts` → `tests/unit/lib/commands/kos.test.ts`.

## Jangan commit

`.env`, `.env.local`, build output, `node_modules`, `*.tsbuildinfo` (lihat `.gitignore`).

<!-- END:conventions -->

## Agent skills

### Issue tracker

Issues & PRD hidup sebagai markdown lokal — gak ada remote tracker.

- PRD utama: `docs/PRD.md`.
- Implementation issues per fitur: `.scratch/<feature>/issues/<NN>-<slug>.md`, nomor dari `01`.
- Aktif sekarang: `.scratch/superkost-mvp/issues/` (9 issues: `01-owner-crud-kos`, `02-auth-and-profile`, `03-owner-tambah-kamar-first`, `04-owner-edit-toggle-kamar`, `05-public-landing-page`, `06-public-kamar-list`, `07-public-kamar-detail`, `08-save-favorit`, `09-dashboard-stats`).
- Format issue: `Status:` line di atas (lihat `triage-labels.md`). Diskusi di-append ke `## Comments` di bawah.
- Lihat `docs/agents/issue-tracker.md` untuk detail.

### Triage labels

Lima role kanonik dengan string default: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Lihat `docs/agents/triage-labels.md`.

### Domain docs

`CONTEXT.md` (root) + `docs/adr/` adalah single-context layout. Saat ini belum dibuat di repo — di-create lazy via `/grill-with-docs` atau `/domain-modeling` kalau glossary atau ADR diperlukan. Lihat `docs/agents/domain.md`.

## Project Structure

```
app/                                  # Next.js 16 App Router
  globals.css                         #   Tailwind v4 tokens (@theme)
  layout.tsx                          #   Root: fonts, ThemeProvider, Toaster, TooltipProvider
  page.tsx                            #   / (redirect /dashboard untuk pemilik)
  error.tsx, loading.tsx, not-found.tsx
  (admin)/                            #   Route group dashboard
    layout.tsx
    dashboard/
      page.tsx                        #   Stat cards (issue 09)
      kos/                            #   CRUD kos (issue 01)
        page.tsx, loading.tsx
        tambah/page.tsx               #   Form create
        [id]/edit/page.tsx            #   Form edit
      kamar/                          # ← planned (issues 03, 04)
        page.tsx, tambah/, [id]/edit/
      profile/                        #   Edit profil pemilik
        page.tsx, loading.tsx
  (auth)/                             #   login, register
    login/page.tsx
    register/page.tsx
  (public)/                           # ← planned (issues 05, 06, 07)
    page.tsx                          #   Landing (US-10a)
    kamar/page.tsx                    #   List kamar (US-10)
    kamar/[slug]/page.tsx             #   Detail kamar (US-11)
  (user)/                             # ← planned (issues 02, 08)
    profile/page.tsx                  #   Edit profil
    saved/page.tsx                    #   Favorit
components/
  app-sidebar.tsx, nav-main.tsx, nav-user.tsx, site-header.tsx  # Layout dashboard
  theme-provider.tsx, theme-toggle.tsx
  login-form.tsx, signup-form.tsx     # Client forms (auth pages)
  features/
    dashboard/
      kos/                            # CRUD kos
        form.tsx, list.tsx, detail-sheet.tsx
        location-picker.tsx, form-skeleton.tsx
        index.tsx                     # Barrel export
        actions.ts                    # Server Action (auth + revalidate)
      kamar/                          # ← planned (issues 03, 04)
      profile/                        # ← planned (admin profile edit)
    user/
      profile/
        index.tsx, actions.ts
        hooks/use-profile.ts
    public/                           # ← planned (issues 05, 06, 07)
  shared/                             # Reusable widgets
    card-grid-skeleton.tsx
    file-upload.tsx                   # Upload foto (hormati 3MB serverActions limit)
    icon-list.tsx
    page-filter-bar.tsx
    preset-tags-input.tsx
  ui/                                 # shadcn primitives (lihat daftar di cheatsheet)
hooks/                                # Root hooks (bawaan shadcn)
  use-mobile.ts
lib/
  commands/                           # DAL WRITE + Server Actions (pure, reusable)
    auth.ts, kos.ts, profile.ts
  queries/                            # DAL READ
    auth.ts, kos.ts, profile.ts
  supabase/                           # client.ts, server.ts, proxy.ts
  validations/                        # Zod schemas
    kos.ts, profile.ts
  hooks/                              # Custom hooks
    use-file-upload.ts                # Wrapper untuk file-upload component
    use-form-action.ts                # Type guard (FormActionResult, isFormActionOk/Error)
    use-nominatim.ts                  # Nominatim geocoding (untuk location-picker)
  storage/                            # Supabase Storage helpers
    upload.ts
  utils.ts                            # cn() class merger
  format.ts                           # Currency, date formatters
  kota.ts                             # Static kota list
  facilities.ts                       # Static facility presets
  auth-redirect.ts                    # Auth callback URL helpers
  wa/                                 # ← planned (PRD §6: tombol Chat WA di detail kamar)
tests/                                # Vitest + PGlite
  helpers/{db.ts, setup.ts}
  integration/schema.test.ts
  unit/lib/{commands,hooks,queries,storage,validations}/...
  unit/components/features/...
proxy.ts                              # Next.js 16 middleware (auth + role guard)
supabase/
  migrations/                         # SQL migrations (target ~20+ untuk MVP)
docs/
  PRD.md                              # Product requirements
  agents/                             # Issue tracker, triage, domain workflow
.scratch/
  superkost-mvp/
    issues/01-09-*.md                 # 9 issues MVP (lihat Agent skills → Issue tracker)
```

**Catatan:** folder/component bertanda `← planned` belum ada di repo, akan dibuat saat issue terkait dikerjakan. Jangan bikin preemptive kecuali user minta.
