-- Etapa 2B.4 · Paso 2/2 · Aplicación atómica e idempotente
-- PRERREQUISITO: ejecutar 09-etapa2b4-preflight-articulos.sql y exportar su respaldo.
-- Este archivo NO fue ejecutado durante la preparación.

begin;
select pg_advisory_xact_lock(hashtext('claudia-sanchez:etapa2b4'));

create temp table etapa2b4_expected (
  id uuid primary key,
  old_slug text not null,
  new_slug text,
  seo_title text not null,
  meta_description text not null
) on commit drop;

insert into etapa2b4_expected values
('22a1f5d7-fdaf-44b8-a714-04a418783687','liminalidad-el-espacio-que-nadie-te-enseno-a-cruzar-en-una-transicion-de-ca','liminalidad-transicion-de-carrera','Liminalidad en una transición de carrera','Qué es la liminalidad y cómo se vive ese espacio entre una etapa profesional que terminó y otra que todavía no está definida.'),
('2f4de221-f186-42e2-98d1-ffa698e255bb','el-mapa-que-nadie-nos-dio-como-se-construye-una-carrera-fuera-del-organigra','carrera-fuera-del-organigrama','Cómo construir una carrera fuera del organigrama','Una reflexión sobre cómo convertir la experiencia corporativa en una propuesta de valor y construir una carrera fuera del organigrama.'),
('088ebc82-c543-4331-8f22-6732e0fb332a','de-sprint-a-maraton-tu-carrera-necesita-otro-mapa-ya-no-de-ciclos-sino-de-c','carrera-largo-plazo-cuatro-cuartos','Carrera a largo plazo: el mapa de cuatro cuartos','Un marco de cuatro cuartos para mirar la carrera con un horizonte más largo y reflexionar sobre las distintas etapas de la vida profesional.'),
('f0716513-40dd-449a-b355-98879cecd77d','el-costo-oculto-que-no-consideras-en-tu-transicion-de-carrera-ejecutiva',null,'El costo de la salud en una transición de carrera','Una reflexión personal sobre el lugar de la salud y el bienestar al tomar decisiones durante una transición de carrera ejecutiva.'),
('eb95c59d-b263-43df-a411-98349d052580','tu-fecha-de-vencimiento-en-el-corporativo-ya-existe-la-conoces',null,'Cómo prepararte para una salida del corporativo','Por qué conviene explorar otros roles, ampliar la red y construir una identidad profesional más allá del cargo antes de salir del corporativo.'),
('25b87f08-65e0-4766-a689-ea1e111073f4','el-costo-silencioso-de-aguantar-todo-el-burnout-que-solo-les-pasa-a-los-que','burnout-alto-desempeno-costo-de-aguantar','Burnout y alto desempeño: el costo de aguantar','Una reflexión sobre el agotamiento que puede convivir con el alto desempeño y las señales que llevan a reconsiderar el rumbo profesional.'),
('c75c9990-93d0-4825-af60-bba01a1d7c2d','llevas-anos-resolviendo-todo-menos-a-ti',null,'Llevas años resolviendo todo, menos a ti','La experiencia de Claudia en un retiro de liderazgo consciente y una invitación a hacer una pausa para observar cómo lideras y colaboras.'),
('897838ea-ad68-4269-93e2-07fc1536d389','una-salida-corporativa-no-es-fracaso-es-transicion',null,'Una salida corporativa no es fracaso','Una salida del corporativo abre preguntas sobre identidad, experiencia y alternativas para construir la siguiente etapa profesional.'),
('3f0514df-5073-4a29-8f56-3fa7c2510889','gate-1-de-tu-carrera-el-lanzamiento-importante-empieza-antes-de-salir-al-me','gate-1-antes-de-salir-al-mercado-laboral','Gate 1: antes de salir al mercado laboral','Gate 1 propone revisar experiencia, prioridades, recursos y propuesta de valor antes de iniciar la búsqueda de una nueva etapa profesional.'),
('f50b1eae-9a8d-4361-a69b-5bfdb7b98b65','despues-de-los-40-como-liderar-la-incertidumbre-de-tu-carrera',null,'Cómo liderar la incertidumbre de carrera después de los 40','Preguntas y reflexiones sobre prioridades, bienestar, relaciones y aprendizaje para mirar la incertidumbre profesional después de los 40.'),
('429e8220-5ec0-47c2-b595-328e626df5ca','y-si-el-siguiente-paso-en-tu-carrera-fuera-tu-propio-off-boarding',null,'Offboarding personal para cerrar una etapa laboral','El offboarding personal como una forma de cerrar una etapa profesional y mirar relaciones, entorno e identidad más allá del trabajo.'),
('b0a3c00e-5ba0-4867-bab7-27567582aae2','redisenando-la-jubilacion-tradicional-a-partir-de-los-40',null,'Rediseñar la jubilación tradicional desde los 40','Una mirada a la jubilación que, además de los recursos económicos, considera vínculos, aprendizaje, bienestar y propósito.'),
('242ea9d5-2429-4eb9-8147-76e9374fa7cc','navegando-nuestra-carrera-cuando-lo-personal-se-cruza-con-lo-profesional',null,'Cuando lo personal se cruza con la carrera','Una reflexión personal sobre cómo el proyecto de formar una familia puede atravesar el trabajo, el sentido profesional y la necesidad de apoyo.'),
('cb212fa7-64d0-4f05-b868-3be17a40c8f7','longevidad-consciente-un-mapa-para-el-futuro-de-nuestra-carrera',null,'Longevidad consciente y futuro de la carrera','Una mirada a la longevidad profesional y a las dimensiones que influyen al pensar el futuro y la segunda mitad de la carrera.'),
('793c4c3c-d462-40b3-9a8e-6e7a92264d22','como-saber-si-la-cultura-de-una-empresa-es-para-ti-la-clave-esta-en-la-info','como-evaluar-cultura-empresa-antes-de-aceptar','Cómo saber si la cultura de una empresa es para ti','Preguntas, fuentes y conversaciones que ayudan a conocer la cultura de una empresa y contrastarla antes de aceptar una oferta laboral.'),
('3be0fd4e-332e-4910-a543-9d7cfd67af43','el-climax-de-la-sabiduria-femenina-liderar-en-la-etapa-de-la-reorganizacion',null,'Menopausia, liderazgo y rumbo profesional','Una reflexión sobre menopausia, experiencia y liderazgo, y sobre las preguntas profesionales que pueden aparecer en esta etapa.'),
('9cde48a4-aa25-4985-880b-c0a12a8d60a6','redescubriendo-tu-carrera-a-los-40-la-clave-biologica-que-nadie-te-cuenta',null,'Redescubrir tu carrera después de los 40','Una reflexión sobre experiencia, aprendizajes y prioridades para mirar la carrera y los próximos pasos profesionales después de los 40.'),
('25b12273-fc64-40b7-ba38-506df5b60b73','en-manos-de-quien-dejarias-tu-carrera',null,'Coach, mentor o headhunter: cómo se diferencian','Diferencias entre coach de carrera, mentor y headhunter, y criterios que conviene considerar al elegir acompañamiento profesional.');

do $$
declare n integer;
begin
  select count(*) into n from etapa2b4_expected;
  if n <> 18 then raise exception 'Etapa 2B.4: se esperaban 18 valores, hay %', n; end if;

  select count(*) into n
  from etapa2b4_expected e
  join public.articles a on a.id=e.id
  join public.sites s on s.id=a.site_id and s.slug='claudia-sanchez';
  if n <> 18 then raise exception 'Etapa 2B.4: faltan IDs en public.articles (encontrados %/18)', n; end if;

  if exists (
    select 1 from etapa2b4_expected e join public.articles a on a.id=e.id
    where a.slug not in (e.old_slug, coalesce(e.new_slug,e.old_slug))
  ) then raise exception 'Etapa 2B.4: al menos un artículo tiene un slug inesperado'; end if;

  if exists (
    select 1
    from etapa2b4_expected e
    join public.articles intended on intended.id=e.id
    join public.articles a on a.site_id=intended.site_id and a.slug=e.new_slug and a.id<>e.id
    where e.new_slug is not null
  ) then raise exception 'Etapa 2B.4: al menos un slug nuevo colisiona con otro registro'; end if;
end $$;

-- Respaldo durable, una sola vez por artículo. Conserva la fila completa anterior a la primera aplicación.
create table if not exists public.article_etapa2b4_backup (
  article_id uuid primary key,
  backed_up_at timestamptz not null default now(),
  row_data jsonb not null
);
alter table public.article_etapa2b4_backup enable row level security;
revoke all on table public.article_etapa2b4_backup from anon, authenticated;

insert into public.article_etapa2b4_backup(article_id,row_data)
select a.id,to_jsonb(a)
from public.articles a join etapa2b4_expected e on e.id=a.id
on conflict (article_id) do nothing;

-- Evita que triggers de updated_at o despliegue modifiquen fechas o desplieguen antes de la autorización.
-- Las restricciones de unicidad/FK siguen activas (DISABLE TRIGGER USER no desactiva triggers de constraint).
alter table public.articles disable trigger user;

-- Solo estos dos campos SEO cambian en esta sentencia.
update public.articles a
set seo_title=e.seo_title,
    meta_description=e.meta_description
from etapa2b4_expected e
where a.id=e.id
  and (a.seo_title is distinct from e.seo_title or a.meta_description is distinct from e.meta_description);

-- Solo los seis slugs aprobados; la condición permite repetir la migración sin cambios.
update public.articles a
set slug=e.new_slug
from etapa2b4_expected e
where a.id=e.id and e.new_slug is not null and a.slug=e.old_slug;

alter table public.articles enable trigger user;

do $$
declare n integer;
begin
  select count(*) into n
  from etapa2b4_expected e join public.articles a on a.id=e.id
  where a.seo_title=e.seo_title
    and a.meta_description=e.meta_description
    and a.slug=coalesce(e.new_slug,e.old_slug);
  if n <> 18 then raise exception 'Etapa 2B.4: validación final fallida (%/18)', n; end if;

  if exists (
    select 1 from public.articles
    where site_id=(select id from public.sites where slug='claudia-sanchez')
    group by site_id,slug having count(*) > 1
  ) then raise exception 'Etapa 2B.4: hay slugs duplicados dentro de un sitio'; end if;

  if exists (
    select 1 from etapa2b4_expected e
    join public.articles a on a.id=e.id
    join public.article_etapa2b4_backup b on b.article_id=a.id
    where (to_jsonb(a) - 'seo_title' - 'meta_description' - 'slug')
       is distinct from (b.row_data - 'seo_title' - 'meta_description' - 'slug')
  ) then raise exception 'Etapa 2B.4: cambió un campo protegido; se revierte toda la transacción'; end if;
end $$;

select a.id,a.slug,a.seo_title,a.meta_description
from public.articles a join etapa2b4_expected e on e.id=a.id
order by a.id;

commit;
