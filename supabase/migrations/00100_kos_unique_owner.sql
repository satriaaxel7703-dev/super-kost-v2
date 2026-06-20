-- Q6 grill: 1 Pemilik = 1 Kos (DB-level constraint)
-- Schema: 1 owner = 1 Kos enforced at DB level, bukan cuma UI.
alter table public.kos
  add constraint kos_unique_owner unique (owner_id);
