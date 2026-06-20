-- ============================================================
-- Table-level grants untuk anon & authenticated
-- ============================================================

-- Default privileges (untuk tabel baru di masa depan)
alter default privileges in schema public
  grant select on tables to anon, authenticated;
alter default privileges in schema public
  grant insert, update, delete on tables to authenticated;

-- Tabel: profile
grant select on public.profile to anon, authenticated;
grant insert, update on public.profile to authenticated;

-- Tabel: kos
grant select on public.kos to anon, authenticated;
grant insert, update, delete on public.kos to authenticated;

-- Tabel: kamar (issue 03)
grant select on public.kamar to anon, authenticated;
grant insert, update, delete on public.kamar to authenticated;
