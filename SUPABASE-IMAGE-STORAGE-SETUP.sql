-- DERMAQ question image storage setup
-- Run this in Supabase Dashboard > SQL Editor.
-- Creates a public-read bucket; only authenticated DERMAQ administrators may upload/update/delete files.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('question-images', 'question-images', true, 8388608, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "DERMAQ public can view question images" on storage.objects;
drop policy if exists "DERMAQ admins can upload question images" on storage.objects;
drop policy if exists "DERMAQ admins can update question images" on storage.objects;
drop policy if exists "DERMAQ admins can delete question images" on storage.objects;

create policy "DERMAQ public can view question images"
on storage.objects for select
to public
using (bucket_id = 'question-images');

create policy "DERMAQ admins can upload question images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'question-images' and public.is_dermaq_admin());

create policy "DERMAQ admins can update question images"
on storage.objects for update
to authenticated
using (bucket_id = 'question-images' and public.is_dermaq_admin())
with check (bucket_id = 'question-images' and public.is_dermaq_admin());

create policy "DERMAQ admins can delete question images"
on storage.objects for delete
to authenticated
using (bucket_id = 'question-images' and public.is_dermaq_admin());
