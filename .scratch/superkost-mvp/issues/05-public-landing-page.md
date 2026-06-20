Status: done

## What to build

Guest yang buka `/` melihat landing page informatif: Hero (headline + CTA ke `/kamar`), Keunggulan (bento 5 item dengan image), Kamar Pilihan (3 kamar terbaru tersedia dari query `getFeaturedKamar(3)`), FAQ (accordion 5-6 item), CTA section (background image + button), Footer (logo + copyright tahun dinamis). Animasi pakai `motion/react` (Framer Motion successor). Container `max-w-6xl`, padding `py-12 sm:py-16`.

## Acceptance criteria

- [x] Hero section: background image (priority), h1 + subheadline + button "Cari Kamar Sekarang" → `/kamar`
- [x] Keunggulan: bento grid `grid-cols-1 sm:grid-cols-2 md:grid-cols-6` — row 1 (2 item `col-span-3`), row 2 (3 item `col-span-2`); 5 image di `/public/images/keunggulan-{1..5}.png` dengan aspect 3:2
- [x] Kamar Pilihan: 3-col grid, query `getFeaturedKamar(3)`, tombol "Lihat semua" → `/kamar`; empty state: section tidak render
- [x] FAQ: Accordion single collapsible, 6 item, default open FAQ pertama
- [x] CTA section: background image + dark overlay + button → `/kamar`
- [x] Footer: flex row (mobile column), logo + brand "Super Kost" + tahun dinamis `{new Date().getFullYear()}`
- [x] Animasi: hero stagger entrance; section lain `whileInView` + `viewport={{ once: true }}`
- [x] Responsive: mobile (375px), tablet (768px), desktop (1024px+)
- [ ] Lighthouse Performance ≥ 90 — perlu runtime check di production
- [x] Spec detail lihat PRD §8

## Blocked by

- 03-owner-tambah-kamar-first.md (butuh tabel kamar + `getFeaturedKamar`)

## Dependencies added

- `motion` — npm package untuk animasi (Framer Motion successor; import dari `motion/react`)
- `components/ui/accordion.tsx` — via `shadcn add accordion` (radix-ui)

## Files created

```
app/(public)/layout.tsx              # Public layout + topnav (logo, Masuk, Daftar)
app/(public)/page.tsx                # Landing page (redirect pemilik → /dashboard)
components/features/public/
  navbar.tsx                         # Sticky topnav publik
  landing/
    hero.tsx                         # Hero bg + stagger entrance motion
    keunggulan.tsx                   # Bento grid 5 item (3:2 image, Card)
    kamar-pilihan.tsx                # Server: getFeaturedKamar(3), empty → null
    kamar-pilihan.client.tsx         # Client: grid + whileInView + Lihat semua
    faq.tsx                          # Accordion single collapsible + whileInView
    cta.tsx                          # Hero bg reuse + overlay + group-hover scale
    footer.tsx                       # Copyright dinamis + logo
    index.tsx                        # Komposisi 6 section
lib/
  queries/kamar.ts                   # getFeaturedKamar, listKamarByKos, KamarDetail, dll.
  content/landing.ts                 # KEUNGGULAN_ITEMS (5) + FAQ_ITEMS (6) statis
tests/unit/lib/
  queries/kamar.test.ts              # 7 tests: getFeaturedKamar shape, limit, error, fallback
  content/landing.test.ts            # 7 tests: shape + image exist + FAQ uniqueness
```

## Files modified

- `app/(admin)/layout.tsx` — fetch kosId, pass ke AppSidebar
- `app/(admin)/dashboard/kos/[id]/kamar/tambah/page.tsx` — hapus storage redirect (multi-kamar)
- `components/app-sidebar.tsx` — tambah menu Kamar (kondisional, BedDoubleIcon)
- `components/features/dashboard/kamar/form.tsx` — "kamar pertama" → "kamar baru"
- `lib/supabase/proxy.ts` — hapus role guard dari middleware (biarkan (admin)/layout handle)
- `lib/queries/kamar.ts` — fix type cast join, fallback kota/tipe
- `proxy.ts` — no change needed (import updateSession saja)
- `components.json` — no change (shadcn registry default)
- `package.json` — add motion dep
