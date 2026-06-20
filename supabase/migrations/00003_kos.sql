create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- enable pgcrypto for gen_random_uuid
create extension if not exists "pgcrypto";

create table public.kos (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid not null references auth.users(id) on delete cascade,
  nama_kos          text not null check (length(nama_kos) >= 3),
  tipe              text not null check (tipe in ('putra', 'putri', 'campur')),
  alamat            text not null,
  kota              text not null,
  latitude          numeric(9,6),
  longitude         numeric(9,6),
  nama_pemilik      text not null,
  wa_pemilik        text not null check (wa_pemilik ~ '^[0-9]{10,15}$'),
  rekening_bank     text not null check (length(rekening_bank) >= 2),
  nomor_rekening    text not null check (nomor_rekening ~ '^[0-9]{5,30}$'),
  atas_nama         text not null check (length(atas_nama) >= 3),
  fasilitas_umum    text[] not null default '{}',
  peraturan_lainnya text[] not null default '{}',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index kos_owner_id_idx on public.kos (owner_id);
create index kos_kota_idx on public.kos (kota);
create index kos_tipe_idx on public.kos (tipe);
create index kos_fasilitas_umum_gin_idx on public.kos using gin (fasilitas_umum);

create trigger kos_set_updated_at
  before update on public.kos
  for each row execute function public.set_updated_at();

alter table public.kos enable row level security;

create policy "kos_select_public"
  on public.kos for select
  to anon, authenticated
  using (true);

create policy "kos_insert_pemilik"
  on public.kos for insert
  to authenticated
  with check (
    auth.uid() = owner_id and
    exists (
      select 1 from public.profile
      where id = auth.uid() and role = 'pemilik'
    )
  );

create policy "kos_update_pemilik"
  on public.kos for update
  to authenticated
  using (
    auth.uid() = owner_id and
    exists (
      select 1 from public.profile
      where id = auth.uid() and role = 'pemilik'
    )
  )
  with check (
    auth.uid() = owner_id and
    exists (
      select 1 from public.profile
      where id = auth.uid() and role = 'pemilik'
    )
  );

create policy "kos_delete_pemilik"
  on public.kos for delete
  to authenticated
  using (
    auth.uid() = owner_id and
    exists (
      select 1 from public.profile
      where id = auth.uid() and role = 'pemilik'
    )
  );
