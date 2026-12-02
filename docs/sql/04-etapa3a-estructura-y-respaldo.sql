-- ETAPA 3A · SOLO LECTURA. Ejecutar en el SQL Editor de Supabase, consulta por consulta (seleccionar y Run).
-- Ninguna consulta modifica datos. Todas se limitan al sitio de Claudia (1875d747-…). No incluyen artículos.

-- ───────────────────────── Q1 · Páginas (claves y rutas) ─────────────────────────
-- Devolver el resultado completo: define si la sync crea, actualiza o aborta por conflicto de ruta.
select key, route, slug, name, position, id
from public.pages
where site_id = '1875d747-0758-4c09-b5b3-935a6ace0249'
order by position, route;

-- ───────────────────────── Q2 · Secciones (estructura, sin textos) ─────────────────────────
-- Incluye secciones ocultas o retiradas, que la RPC pública no muestra.
select p.route, s.key, s.position, s.visible, s.sync_status,
       jsonb_array_length(coalesce(s.field_schema, '[]'::jsonb)) as campos_declarados,
       (select string_agg(k, ',' order by k) from jsonb_object_keys(s.content) k) as claves_contenido
from public.sections s join public.pages p on p.id = s.page_id
where p.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249'
order by p.route, s.position;

-- ───────────────────────── Q3 · Columnas y restricciones de pages/sections ─────────────────────────
-- Para saber si existen columnas de publicación/visibilidad y restricciones únicas (slug, key, route).
select table_name, column_name, data_type, column_default
from information_schema.columns
where table_schema = 'public' and table_name in ('pages', 'sections')
order by table_name, ordinal_position;

select conrelid::regclass as tabla, conname, pg_get_constraintdef(oid) as definicion
from pg_constraint
where conrelid in ('public.pages'::regclass, 'public.sections'::regclass) and contype in ('u', 'p', 'f', 'c');

select indexname, indexdef from pg_indexes
where schemaname = 'public' and tablename in ('pages', 'sections');

-- ───────────────────────── Q4 · Definición de las RPC públicas (R13) ─────────────────────────
select p.proname, pg_get_functiondef(p.oid)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('get_public_section', 'get_public_site_global');

-- ───────────────────────── Q5 · Usuario owner (requisito de la sync) ─────────────────────────
-- La sync solo funciona para un usuario con rol owner en este sitio. Verificar que el correo con el que se
-- inicia sesión en Eze CMS figure aquí.
select u.email, su.role
from public.site_users su join auth.users u on u.id = su.user_id
where su.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249';

-- ───────────────────────── Q6 · Respaldo completo (guardar como archivo) ─────────────────────────
-- Copiar el valor de la celda «backup» y guardarlo como
--   ../claudia-sanchez-cms-backups/<fecha>_owner-sql/backup.json
-- Es el punto de reversión: filas completas de pages, sections (content, field_schema, settings, position,
-- visible, sync_status), site_globals y site_modules del sitio, con sus ids.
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

-- Q7 · Huella del respaldo: anotar estos números junto al archivo para comprobar que se copió completo.
select
  (select count(*) from public.pages where site_id = '1875d747-0758-4c09-b5b3-935a6ace0249') as paginas,
  (select count(*) from public.sections s join public.pages p on p.id = s.page_id where p.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249') as secciones,
  (select count(*) from public.site_globals where site_id = '1875d747-0758-4c09-b5b3-935a6ace0249') as globales,
  (select md5(string_agg(s.id::text || s.content::text, '|' order by s.id)) from public.sections s join public.pages p on p.id = s.page_id where p.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249') as huella_secciones;
