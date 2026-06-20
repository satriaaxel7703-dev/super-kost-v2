alter table public.profile
  add column if not exists foto_url text;

insert into storage.buckets (id, name, public)
values ('profile-foto', 'profile-foto', true)
on conflict (id) do nothing;

drop policy if exists "profile-foto_public_read" on storage.objects;
create policy "profile-foto_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'profile-foto');

drop policy if exists "profile-foto_insert_own" on storage.objects;
create policy "profile-foto_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'profile-foto'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "profile-foto_update_own" on storage.objects;
create policy "profile-foto_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'profile-foto'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "profile-foto_delete_own" on storage.objects;
create policy "profile-foto_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'profile-foto'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
