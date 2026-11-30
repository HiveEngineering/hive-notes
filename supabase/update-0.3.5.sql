-- Hive-Notes 0.3.5: let the server functions (hn-admin, hn-submit) use the Hive-Notes tables.
-- Newer Supabase projects don't give the service role access to new tables automatically.
-- Safe to run more than once.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.hn_staff, public.hn_config, public.hn_notes to service_role;
grant execute on function public.hn_login_email(text), public.hn_touch(), public.hn_claim_first_admin(text, text), public.hn_role(), public.hn_is_admin(), public.hn_is_staff() to service_role;
