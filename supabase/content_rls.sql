-- ============================================================
--  ROW LEVEL SECURITY for the CMS content tables
--  schema.sql created projects, skills, experience and
--  freelance_services WITHOUT row level security, which means
--  anyone holding the public anon key (it ships in the site's
--  JavaScript) could insert, edit or delete your content.
--
--  This applies the same rule site_settings already uses:
--  everyone can READ, only a signed-in admin can WRITE.
--  The site keeps working exactly as before.
--  Run once in Supabase → SQL Editor. Safe to re-run.
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array['projects','skills','experience','freelance_services'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "Public read %1$s" on %1$I', t);
    execute format('create policy "Public read %1$s" on %1$I for select using (true)', t);
    execute format('drop policy if exists "Admin write %1$s" on %1$I', t);
    execute format('create policy "Admin write %1$s" on %1$I for all using (auth.role() = ''authenticated'') with check (auth.role() = ''authenticated'')', t);
  end loop;
end $$;
