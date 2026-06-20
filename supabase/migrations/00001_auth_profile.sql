-- grant schema access untuk anon & authenticated
grant usage on schema public to anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profile (id, role)
  values (new.id, new.raw_user_meta_data ->> 'role');
  return new;
end;
$$;

create table if not exists public.profile (
  id                    uuid primary key references auth.users(id) on delete cascade,
  role                  text check (role in ('pencari', 'pemilik')),
  nama_lengkap          text,
  no_whatsapp           text,
  jenis_kelamin         text check (jenis_kelamin in ('L', 'P')),
  tgl_lahir             date,
  pekerjaan             text,
  kota_asal             text,
  status                text,
  pendidikan_terakhir   text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

alter table public.profile enable row level security;

drop policy if exists "profile_select_own" on public.profile;
create policy "profile_select_own"
  on public.profile for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profile_insert_own" on public.profile;
create policy "profile_insert_own"
  on public.profile for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profile_update_own" on public.profile;
create policy "profile_update_own"
  on public.profile for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
