-- Hive-Notes 0.4.0: Observation Report photos.
-- Photos are stored as files in a private bucket (hn-photos), in a folder per person and report:
--   <owner id>/<report id>/<photo id>.jpg
-- Whoever can open the report (the owner, its project manager, admins) can view its photos;
-- only the owner can add, replace or remove them. Safe to run more than once.
insert into storage.buckets (id, name, public) values ('hn-photos', 'hn-photos', false) on conflict (id) do nothing;

drop policy if exists hn_photos_read on storage.objects;
create policy hn_photos_read on storage.objects for select to authenticated
  using (bucket_id = 'hn-photos' and exists (
    select 1 from public.hn_notes n where n.id::text = (storage.foldername(name))[2]
      and (n.owner = auth.uid() or n.pm = auth.uid() or public.hn_is_admin())));
drop policy if exists hn_photos_insert on storage.objects;
create policy hn_photos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'hn-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.hn_is_staff());
drop policy if exists hn_photos_update on storage.objects;
create policy hn_photos_update on storage.objects for update to authenticated
  using (bucket_id = 'hn-photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'hn-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists hn_photos_delete on storage.objects;
create policy hn_photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'hn-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.hn_is_admin()));
