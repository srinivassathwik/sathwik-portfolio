-- ============================================================
--  ADD NEW SKILLS (GenAI + the tools used to build this site)
--  Run once in Supabase → SQL Editor. Safe to re-run: a skill
--  that already exists (same name) is skipped. Levels are
--  starting guesses — adjust them in the admin bar afterwards.
-- ============================================================
insert into skills (name, category, level, order_index)
select v.name, v.category, v.level,
       (select coalesce(max(order_index), 0) from skills) + v.n
from (values
  ('Generative AI', 'GenAI', 90, 1),
  ('AI Pair Programming (Copilot, Claude)', 'GenAI', 92, 2),
  ('Local LLMs (Ollama)', 'GenAI', 78, 3),
  ('React', 'Web', 80, 4),
  ('Vite', 'Tool', 80, 5),
  ('Tailwind CSS', 'Web', 78, 6),
  ('Framer Motion', 'Web', 75, 7),
  ('Supabase', 'Database', 82, 8),
  ('PostgreSQL', 'Database', 72, 9),
  ('Edge Functions (Deno)', 'Cloud', 70, 10),
  ('Render (Deploy)', 'Cloud', 78, 11),
  ('Vitest & Testing Library', 'Testing', 72, 12),
  ('REST APIs', 'Web', 85, 13),
  ('SEO & GEO', 'Web', 75, 14)
) as v(name, category, level, n)
where not exists (select 1 from skills s where lower(s.name) = lower(v.name));
