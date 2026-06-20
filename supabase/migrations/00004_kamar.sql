-- ============================================================
-- Issue 03: kamar (room) table + slug trigger + RLS + storage
-- See PRD §7 for column spec, issue 03 for scope.
-- ============================================================

-- pgcrypto for gen_random_uuid (idempotent, no-op if extension already enabled
-- in production; tests/helpers/db.ts strips CREATE EXTENSION for pglite).
create extension if not exists "pgcrypto";

create table public.kamar (
  id                uuid primary key default gen_random_uuid(),
  kos_id            uuid not null references public.kos(id) on delete cascade,
  nama_kamar        text not null check (length(nama_kamar) >= 3),
  harga             bigint not null check (harga > 0),
  ukuran_panjang    numeric(5,2) not null check (ukuran_panjang > 0),
  ukuran_lebar      numeric(5,2) not null check (ukuran_lebar > 0),
  include_listrik   boolean not null default false,
  fasilitas_kamar   text[] not null default '{}',
  fasilitas_km      text[] not null default '{}',
  foto_kamar        text[] not null default '{}',
  slug              text not null unique,
  deskripsi         text not null,
  status            text not null default 'tersedia'
                      check (status in ('tersedia', 'tidak_tersedia')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index kamar_kos_id_idx on public.kamar (kos_id);
create index kamar_status_idx on public.kamar (status);

-- ============================================================
-- Slugify helper: lowercase, non-alnum -> '-', trim, collapse, max 60 chars
-- ============================================================
create or replace function public.slugify_kamar(input text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(
    substring(
      lower(regexp_replace(coalesce(input, ''), '[^a-zA-Z0-9]+', '-', 'g')),
      1,
      60
    ),
    '-+', '-', 'g'
  ))
$$;

-- ============================================================
-- Slug generator: BEFORE INSERT OR UPDATE
-- - slugify nama_kamar + 6-char base36 random suffix
-- - retry on collision (max 5 attempts)
-- - on UPDATE: only regenerate if slug is null/empty
-- ============================================================
create or replace function public.generate_kamar_slug()
returns trigger
language plpgsql
as $$
declare
  base text;
  candidate text;
  attempt int := 0;
  max_attempts constant int := 5;
begin
  if tg_op = 'UPDATE' and new.slug is not null and length(new.slug) > 0 then
    return new;
  end if;

  base := public.slugify_kamar(new.nama_kamar);
  if base = '' then
    base := 'kamar';
  end if;

  while attempt < max_attempts loop
    candidate := base || '-' || substr(md5(random()::text), 1, 6);
    if not exists (select 1 from public.kamar where slug = candidate) then
      new.slug := candidate;
      return new;
    end if;
    attempt := attempt + 1;
  end loop;

  raise exception 'generate_kamar_slug: failed to generate unique slug after % attempts', max_attempts;
end;
$$;

create trigger generate_kamar_slug
  before insert or update on public.kamar
  for each row execute function public.generate_kamar_slug();

-- ============================================================
-- Reuse set_updated_at() from 00003_kos.sql
-- ============================================================
create trigger kamar_set_updated_at
  before update on public.kamar
  for each row execute function public.set_updated_at();

-- ============================================================
-- RLS
-- ============================================================
alter table public.kamar enable row level security;

drop policy if exists "kamar_select_public_tersedia" on public.kamar;
create policy "kamar_select_public_tersedia"
  on public.kamar for select
  to anon, authenticated
  using (status = 'tersedia');

drop policy if exists "kamar_select_owner" on public.kamar;
create policy "kamar_select_owner"
  on public.kamar for select
  to authenticated
  using (
    exists (
      select 1 from public.kos
      where kos.id = kamar.kos_id
        and kos.owner_id = auth.uid()
    )
  );

drop policy if exists "kamar_insert_owner" on public.kamar;
create policy "kamar_insert_owner"
  on public.kamar for insert
  to authenticated
  with check (
    exists (
      select 1 from public.kos
      where kos.id = kos_id
        and kos.owner_id = auth.uid()
    )
  );

drop policy if exists "kamar_update_owner" on public.kamar;
create policy "kamar_update_owner"
  on public.kamar for update
  to authenticated
  using (
    exists (
      select 1 from public.kos
      where kos.id = kamar.kos_id
        and kos.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.kos
      where kos.id = kos_id
        and kos.owner_id = auth.uid()
    )
  );

drop policy if exists "kamar_delete_owner" on public.kamar;
create policy "kamar_delete_owner"
  on public.kamar for delete
  to authenticated
  using (
    exists (
      select 1 from public.kos
      where kos.id = kamar.kos_id
        and kos.owner_id = auth.uid()
    )
  );

-- ============================================================
-- Storage bucket: kamar-foto (path: {owner_id}/{kamar_id}/{filename})
-- Storage SQL is filtered out by tests/helpers/db.ts (pglite-incompatible).
-- Apply to live Supabase via `supabase db push`.
-- ============================================================
insert into storage.buckets (id, name, public)
values ('kamar-foto', 'kamar-foto', true)
on conflict (id) do nothing;

drop policy if exists "kamar-foto_public_read" on storage.objects;
create policy "kamar-foto_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'kamar-foto');

drop policy if exists "kamar-foto_insert_owner" on storage.objects;
create policy "kamar-foto_insert_owner"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'kamar-foto'
    and (storage.foldername(name))[1] = auth.uid()::text
    and (storage.foldername(name))[2] is not null
  );

drop policy if exists "kamar-foto_update_owner" on storage.objects;
create policy "kamar-foto_update_owner"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'kamar-foto'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "kamar-foto_delete_owner" on storage.objects;
create policy "kamar-foto_delete_owner"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'kamar-foto'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
