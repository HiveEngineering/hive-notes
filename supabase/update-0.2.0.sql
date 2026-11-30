-- Hive-Notes 0.2.0 update – run once in the Supabase SQL Editor if you set up 0.1.0.
-- Adds the private folder for SOP / SWP PDFs. Safe to run again.

-- ---------------------------------------------------------------- SOP / SWP files (0.2.0)
-- Private bucket: every active staff member can read; only admins can upload, replace or delete.
insert into storage.buckets (id, name, public) values ('hn-docs', 'hn-docs', false) on conflict (id) do nothing;

drop policy if exists hn_docs_read on storage.objects;
create policy hn_docs_read on storage.objects for select to authenticated
  using (bucket_id = 'hn-docs' and public.hn_is_staff());
drop policy if exists hn_docs_insert on storage.objects;
create policy hn_docs_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'hn-docs' and public.hn_is_admin());
drop policy if exists hn_docs_update on storage.objects;
create policy hn_docs_update on storage.objects for update to authenticated
  using (bucket_id = 'hn-docs' and public.hn_is_admin()) with check (bucket_id = 'hn-docs' and public.hn_is_admin());
drop policy if exists hn_docs_delete on storage.objects;
create policy hn_docs_delete on storage.objects for delete to authenticated
  using (bucket_id = 'hn-docs' and public.hn_is_admin());
