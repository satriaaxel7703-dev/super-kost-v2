-- Bug fix: profile.role bisa NULL kalau signUp tidak pass options.data.role.
-- Trigger `handle_new_user` insert NULL dari `raw_user_meta_data ->> 'role'`.
-- Akibatnya `getProfileComplete` selalu return false walau 3 field user-editable
-- sudah diisi (form profile sengaja tidak expose field role).
--
-- Fix 2 lapis:
-- 1. Defensive trigger: default role ke 'pencari' kalau raw_user_meta_data
--    kosong / NULL. Asumsi: user yang register via web app default-nya 'pencari'
--    (pemilik pilih 'pemilik' secara eksplisit di form register).
-- 2. Backfill existing NULL rows ke 'pencari'. User dengan role NULL diasumsikan
--    'pencari' — mereka tidak akan bisa dapat akses /dashboard (guard butuh
--    role='pemilik'), jadi default ke 'pencari' aman.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  user_role text;
begin
  user_role := coalesce(nullif(new.raw_user_meta_data ->> 'role', ''), 'pencari');
  insert into public.profile (id, role)
  values (new.id, user_role);
  return new;
end;
$$;

-- Backfill existing rows where role is NULL.
update public.profile
set role = 'pencari'
where role is null;
