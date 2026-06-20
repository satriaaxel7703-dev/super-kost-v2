-- Q5 grill: profile simplified to 4 field wajib.
-- Drop 5 field non-essential: tgl_lahir, pekerjaan, kota_asal, status, pendidikan_terakhir.
-- CASCADE drops dependent indexes/constraints.
-- Note: NOT NULL constraint on the 4 wajib enforced at app level (Zod),
-- not at DB level — handle_new_user trigger creates profile row with empty
-- placeholders; app must UPDATE them during profile completion.
alter table public.profile drop column if exists tgl_lahir cascade;
alter table public.profile drop column if exists pekerjaan cascade;
alter table public.profile drop column if exists kota_asal cascade;
alter table public.profile drop column if exists status cascade;
alter table public.profile drop column if exists pendidikan_terakhir cascade;
