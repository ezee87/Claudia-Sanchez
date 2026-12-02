-- Etapa 2B.4 · Paso 1/2 · Preflight y respaldo exportable (SOLO LECTURA)
-- Ejecutar primero en Supabase SQL Editor y exportar el tercer resultado antes del paso 2.
-- No bloquea ni escribe: el paso 2 repite estas validaciones dentro de su propia transacción.

-- 1. Debe devolver: expected_count=18, found_count=18, missing_count=0.
with expected(id) as (values
  ('22a1f5d7-fdaf-44b8-a714-04a418783687'::uuid), ('2f4de221-f186-42e2-98d1-ffa698e255bb'::uuid),
  ('088ebc82-c543-4331-8f22-6732e0fb332a'::uuid), ('f0716513-40dd-449a-b355-98879cecd77d'::uuid),
  ('eb95c59d-b263-43df-a411-98349d052580'::uuid), ('25b87f08-65e0-4766-a689-ea1e111073f4'::uuid),
  ('c75c9990-93d0-4825-af60-bba01a1d7c2d'::uuid), ('897838ea-ad68-4269-93e2-07fc1536d389'::uuid),
  ('3f0514df-5073-4a29-8f56-3fa7c2510889'::uuid), ('f50b1eae-9a8d-4361-a69b-5bfdb7b98b65'::uuid),
  ('429e8220-5ec0-47c2-b595-328e626df5ca'::uuid), ('b0a3c00e-5ba0-4867-bab7-27567582aae2'::uuid),
  ('242ea9d5-2429-4eb9-8147-76e9374fa7cc'::uuid), ('cb212fa7-64d0-4f05-b868-3be17a40c8f7'::uuid),
  ('793c4c3c-d462-40b3-9a8e-6e7a92264d22'::uuid), ('3be0fd4e-332e-4910-a543-9d7cfd67af43'::uuid),
  ('9cde48a4-aa25-4985-880b-c0a12a8d60a6'::uuid), ('25b12273-fc64-40b7-ba38-506df5b60b73'::uuid)
)
select count(*) as expected_count,
       count(a.id) as found_count,
       count(*) filter (where a.id is null) as missing_count
from expected e
left join public.articles a on a.id = e.id;

-- 2. Debe devolver cero filas. Revisa TODOS los registros, incluidos borradores.
with targets(id, old_slug, new_slug) as (values
  ('22a1f5d7-fdaf-44b8-a714-04a418783687'::uuid, 'liminalidad-el-espacio-que-nadie-te-enseno-a-cruzar-en-una-transicion-de-ca', 'liminalidad-transicion-de-carrera'),
  ('2f4de221-f186-42e2-98d1-ffa698e255bb'::uuid, 'el-mapa-que-nadie-nos-dio-como-se-construye-una-carrera-fuera-del-organigra', 'carrera-fuera-del-organigrama'),
  ('088ebc82-c543-4331-8f22-6732e0fb332a'::uuid, 'de-sprint-a-maraton-tu-carrera-necesita-otro-mapa-ya-no-de-ciclos-sino-de-c', 'carrera-largo-plazo-cuatro-cuartos'),
  ('25b87f08-65e0-4766-a689-ea1e111073f4'::uuid, 'el-costo-silencioso-de-aguantar-todo-el-burnout-que-solo-les-pasa-a-los-que', 'burnout-alto-desempeno-costo-de-aguantar'),
  ('3f0514df-5073-4a29-8f56-3fa7c2510889'::uuid, 'gate-1-de-tu-carrera-el-lanzamiento-importante-empieza-antes-de-salir-al-me', 'gate-1-antes-de-salir-al-mercado-laboral'),
  ('793c4c3c-d462-40b3-9a8e-6e7a92264d22'::uuid, 'como-saber-si-la-cultura-de-una-empresa-es-para-ti-la-clave-esta-en-la-info', 'como-evaluar-cultura-empresa-antes-de-aceptar')
)
select a.id, a.slug as colliding_slug, t.id as intended_article_id
from targets t
join public.articles intended on intended.id = t.id
join public.articles a on a.site_id = intended.site_id and a.slug = t.new_slug and a.id <> t.id;

-- 3. Respaldo exportable de los 18 registros. Guardar el resultado completo (JSON/CSV).
with expected(id) as (values
  ('22a1f5d7-fdaf-44b8-a714-04a418783687'::uuid), ('2f4de221-f186-42e2-98d1-ffa698e255bb'::uuid),
  ('088ebc82-c543-4331-8f22-6732e0fb332a'::uuid), ('f0716513-40dd-449a-b355-98879cecd77d'::uuid),
  ('eb95c59d-b263-43df-a411-98349d052580'::uuid), ('25b87f08-65e0-4766-a689-ea1e111073f4'::uuid),
  ('c75c9990-93d0-4825-af60-bba01a1d7c2d'::uuid), ('897838ea-ad68-4269-93e2-07fc1536d389'::uuid),
  ('3f0514df-5073-4a29-8f56-3fa7c2510889'::uuid), ('f50b1eae-9a8d-4361-a69b-5bfdb7b98b65'::uuid),
  ('429e8220-5ec0-47c2-b595-328e626df5ca'::uuid), ('b0a3c00e-5ba0-4867-bab7-27567582aae2'::uuid),
  ('242ea9d5-2429-4eb9-8147-76e9374fa7cc'::uuid), ('cb212fa7-64d0-4f05-b868-3be17a40c8f7'::uuid),
  ('793c4c3c-d462-40b3-9a8e-6e7a92264d22'::uuid), ('3be0fd4e-332e-4910-a543-9d7cfd67af43'::uuid),
  ('9cde48a4-aa25-4985-880b-c0a12a8d60a6'::uuid), ('25b12273-fc64-40b7-ba38-506df5b60b73'::uuid)
)
select a.id, a.slug, a.seo_title, a.meta_description, to_jsonb(a) as full_row_backup
from public.articles a join expected e on e.id = a.id
order by a.id;
