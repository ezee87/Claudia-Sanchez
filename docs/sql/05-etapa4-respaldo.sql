-- ETAPA 4A · SOLO LECTURA. Ejecutar en el SQL Editor de Supabase, consulta por consulta (seleccionar y Run).
-- Punto de reversión de la Etapa 4 (estado posterior a la Etapa 3B). Ninguna consulta modifica datos.

-- ───────────────────────── Q1 · Respaldo completo (guardar como archivo) ─────────────────────────
-- Exportar el resultado como JSON (o copiar la celda «backup») y guardarlo en la raíz del proyecto como
--   claudia-cms-backup-etapa4.json        (está en .gitignore; no se versiona)
select jsonb_build_object(
  'read_at', now(),
  'site', (select to_jsonb(s) from public.sites s where s.id = '1875d747-0758-4c09-b5b3-935a6ace0249' and s.slug = 'claudia-sanchez'),
  'pages', (select coalesce(jsonb_agg(to_jsonb(p) order by p.route), '[]'::jsonb)
            from public.pages p where p.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249'),
  'sections', (select coalesce(jsonb_agg(to_jsonb(x) order by p.route, x.position), '[]'::jsonb)
               from public.sections x join public.pages p on p.id = x.page_id
               where p.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249'),
  'site_globals', (select coalesce(jsonb_agg(to_jsonb(g) order by g.key), '[]'::jsonb)
                   from public.site_globals g where g.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249'),
  'site_modules', (select coalesce(jsonb_agg(to_jsonb(m)), '[]'::jsonb)
                   from public.site_modules m where m.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249')
) as backup;

-- ───────────────────────── Q2 · Triggers sobre sections y site_globals ─────────────────────────
-- Esperado: ninguno que valide o reescriba content (las migraciones de Eze CMS no crean ninguno).
select event_object_table as tabla, trigger_name, action_timing, event_manipulation, action_statement
from information_schema.triggers
where event_object_schema = 'public' and event_object_table in ('sections', 'site_globals')
order by 1, 2;

-- ───────────────────────── Q3 · Conteos de control ─────────────────────────
-- Esperado tras la Etapa 3B: paginas 12, secciones 66, globales 2.
select
  (select count(*) from public.pages where site_id = '1875d747-0758-4c09-b5b3-935a6ace0249') as paginas,
  (select count(*) from public.sections s join public.pages p on p.id = s.page_id where p.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249') as secciones,
  (select count(*) from public.site_globals where site_id = '1875d747-0758-4c09-b5b3-935a6ace0249') as globales;
