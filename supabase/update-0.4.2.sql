-- Hive-Notes 0.4.2: fix "new row violates row-level security policy" when a report is sent.
-- Storage reads a file back as it saves it. The read rules only allowed that once the report
-- was saved and linked to the file, but the app uploads the file first. Now people can always
-- read the files in their own folder (as well as the reports they manage, as before).
-- Safe to run more than once.
drop policy if exists hn_pdf_read on storage.objects;
create policy hn_pdf_read on storage.objects for select to authenticated
  using (bucket_id = 'hn-pdfs' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (select 1 from public.hn_notes n where n.pdf_path = storage.objects.name
      and (n.owner = auth.uid() or n.pm = auth.uid() or public.hn_is_admin()))));
drop policy if exists hn_pdf_update on storage.objects;
create policy hn_pdf_update on storage.objects for update to authenticated
  using (bucket_id = 'hn-pdfs' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'hn-pdfs' and (storage.foldername(name))[1] = auth.uid()::text);

-- photos (only if the 0.4.0 photo storage is set up)
do $$ begin
  if exists (select 1 from storage.buckets where id = 'hn-photos') then
    drop policy if exists hn_photos_read on storage.objects;
    create policy hn_photos_read on storage.objects for select to authenticated
      using (bucket_id = 'hn-photos' and (
        (storage.foldername(name))[1] = auth.uid()::text
        or exists (select 1 from public.hn_notes n where n.id::text = (storage.foldername(name))[2]
          and (n.owner = auth.uid() or n.pm = auth.uid() or public.hn_is_admin()))));
  end if;
end $$;
