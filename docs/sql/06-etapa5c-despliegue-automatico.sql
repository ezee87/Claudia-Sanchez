-- Etapa 5C · Despliegue automático de la web de Claudia tras ediciones en Eze CMS.
-- PREPARADO, NO EJECUTADO. Ejecutar solo con autorización, desde el SQL Editor de Supabase, después de:
--   1) habilitar las extensiones pg_net (probado con 0.20.4) y pg_cron (1.6.4) (Dashboard → Database → Extensions);
--   2) crear el Deploy Hook en Vercel y guardarlo en Vault con el nombre claudia_vercel_deploy_hook:
--        select vault.create_secret('<URL del Deploy Hook>', 'claudia_vercel_deploy_hook', 'Deploy Hook de Vercel · web de Claudia');
--      La URL nunca se escribe en este archivo ni en el repositorio.
--
-- Funcionamiento:
--   · Un trigger en public.sections y otro en public.site_globals marcan el sitio como «con cambios pendientes» cuando cambia el
--     contenido de una fila del sitio registrado. Solo actualizan una fila de eze_deploy.site_deploy; no llaman a la red.
--   · Cada minuto, pg_cron ejecuta eze_deploy.dispatch(): si pasaron quiet_seconds (120 s) sin ediciones nuevas, o max_wait_seconds
--     (600 s) desde la primera edición pendiente, envía un único POST al Deploy Hook con pg_net y limpia la marca.
--   · Seguimiento de cada aviso (last_result muestra el último estado):
--       - respuesta 2xx → aceptado;
--       - error HTTP, timeout de pg_net o error de conexión → reintento;
--       - sin respuesta y fuera de la cola de pg_net durante response_timeout_seconds (180 s) → se da por perdido y se reintenta;
--       - todavía en la cola de pg_net → se espera sin encolar otro (evita duplicados); si la cola no avanza en
--         queue_timeout_seconds (900 s), se deja de esperar sin reintentar, porque otro aviso quedaría atascado en la misma cola.
--     Como máximo 3 reintentos por edición; después espera a la próxima edición. Si hay ediciones nuevas, se envía un aviso
--     nuevo y el anterior deja de importar, así que un mismo cambio nunca genera más de un aviso por ronda.
--   · Solo reacciona a los sitios registrados en eze_deploy.site_deploy (aquí, únicamente el de Claudia), no a lecturas, artículos,
--     páginas ni cambios que solo toquen updated_at, settings u otras columnas. El build solo lee, así que no hay ciclos.
-- Se retira por completo con docs/sql/06b-etapa5c-despliegue-automatico-retirar.sql.

begin;

-- 0) Requisitos: extensiones, secreto y sitio exactos. Cualquier falta aborta sin cambios.
do $$
begin
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null or to_regclass('net._http_response') is null then
    raise exception 'Falta la extensión pg_net (Dashboard → Database → Extensions).';
  end if;
  if to_regprocedure('cron.schedule(text,text,text)') is null or to_regprocedure('cron.unschedule(bigint)') is null
     or to_regclass('cron.job') is null then
    raise exception 'Falta la extensión pg_cron (Dashboard → Database → Extensions).';
  end if;
  if to_regclass('vault.decrypted_secrets') is null then
    raise exception 'Vault no está disponible.';
  end if;
  if not exists (select 1 from vault.decrypted_secrets
                 where name = 'claudia_vercel_deploy_hook'
                   and decrypted_secret ~ '^https://api\.vercel\.com/v1/integrations/deploy/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+(\?[A-Za-z0-9=&_.-]*)?$') then
    raise exception 'Falta en Vault el secreto claudia_vercel_deploy_hook con una URL de Deploy Hook de Vercel válida.';
  end if;
  if not exists (select 1 from public.sites where id = '1875d747-0758-4c09-b5b3-935a6ace0249' and slug = 'claudia-sanchez') then
    raise exception 'No se encontró el sitio claudia-sanchez con el id esperado.';
  end if;
end $$;

-- 1) Esquema privado (fuera de la API pública) y estado por sitio.
create schema if not exists eze_deploy;
revoke all on schema eze_deploy from public, anon, authenticated;

create table if not exists eze_deploy.site_deploy (
  site_id           uuid primary key references public.sites(id) on delete cascade,
  vault_secret_name text not null,
  quiet_seconds     integer not null default 120 check (quiet_seconds between 30 and 3600),
  max_wait_seconds  integer not null default 600,
  enabled           boolean not null default true,
  pending_since     timestamptz,   -- primera edición aún no desplegada
  last_change_at    timestamptz,   -- última edición aún no desplegada
  last_request_id   bigint,        -- id de net.http_post del último aviso a Vercel, mientras se sigue su resultado
  last_requested_at timestamptz,
  retries           integer not null default 0,
  check (max_wait_seconds >= quiet_seconds)
);
alter table eze_deploy.site_deploy
  add column if not exists response_timeout_seconds integer not null default 180 check (response_timeout_seconds between 30 and 3600),
  add column if not exists queue_timeout_seconds    integer not null default 900 check (queue_timeout_seconds between 60 and 86400),
  add column if not exists last_result              text;  -- último estado del aviso, para seguimiento
alter table eze_deploy.site_deploy enable row level security;
revoke all on eze_deploy.site_deploy from public, anon, authenticated;

-- 2) Marca de cambios. Nunca hace fallar la edición en el CMS: ante cualquier problema solo deja un aviso en el log.
create or replace function eze_deploy.mark_sites_changed(p_site_ids uuid[])
returns void language plpgsql security definer set search_path = pg_catalog as $$
begin
  update eze_deploy.site_deploy
     set pending_since = coalesce(pending_since, now()), last_change_at = now()
   where site_id = any (p_site_ids) and enabled;
exception when others then
  raise warning '[eze_deploy] No se pudo registrar el cambio: %', sqlerrm;
end $$;

create or replace function eze_deploy.on_section_change()
returns trigger language plpgsql security definer set search_path = pg_catalog as $$
begin
  if tg_op = 'UPDATE' and old.content is not distinct from new.content and old.visible is not distinct from new.visible
     and old.key is not distinct from new.key and old.page_id is not distinct from new.page_id then
    return null;
  end if;
  perform eze_deploy.mark_sites_changed(array(
    select p.site_id from public.pages p
     where p.id = any (array[case when tg_op <> 'INSERT' then old.page_id end, case when tg_op <> 'DELETE' then new.page_id end])));
  return null;
exception when others then
  raise warning '[eze_deploy] No se pudo registrar el cambio de sección: %', sqlerrm;
  return null;
end $$;

create or replace function eze_deploy.on_global_change()
returns trigger language plpgsql security definer set search_path = pg_catalog as $$
begin
  if tg_op = 'UPDATE' and old.content is not distinct from new.content and old.key is not distinct from new.key
     and old.site_id is not distinct from new.site_id then
    return null;
  end if;
  perform eze_deploy.mark_sites_changed(array[case when tg_op <> 'INSERT' then old.site_id end, case when tg_op <> 'DELETE' then new.site_id end]);
  return null;
exception when others then
  raise warning '[eze_deploy] No se pudo registrar el cambio de global: %', sqlerrm;
  return null;
end $$;

drop trigger if exists eze_deploy_section_change on public.sections;
create trigger eze_deploy_section_change after insert or update or delete on public.sections
  for each row execute function eze_deploy.on_section_change();
drop trigger if exists eze_deploy_global_change on public.site_globals;
create trigger eze_deploy_global_change after insert or update or delete on public.site_globals
  for each row execute function eze_deploy.on_global_change();

-- 3) Envío agrupado (lo ejecuta pg_cron cada minuto). Devuelve cuántos avisos envió.

-- ¿El aviso sigue esperando en la cola de pg_net? Si la tabla de cola no existe en la versión instalada, responde false
-- y el seguimiento se basa solo en response_timeout_seconds.
create or replace function eze_deploy.request_queued(p_request_id bigint)
returns boolean language plpgsql stable security definer set search_path = pg_catalog as $$
declare
  v_queued boolean := false;
begin
  if to_regclass('net.http_request_queue') is not null then
    execute 'select exists (select 1 from net.http_request_queue where id = $1)' into v_queued using p_request_id;
  end if;
  return v_queued;
end $$;

create or replace function eze_deploy.dispatch(p_now timestamptz default now())
returns integer language plpgsql security definer set search_path = pg_catalog as $$
declare
  r eze_deploy.site_deploy;
  v_status integer;
  v_timed_out boolean;
  v_error text;
  v_failure text;
  v_url text;
  v_sent integer := 0;
begin
  for r in select * from eze_deploy.site_deploy where enabled for update skip locked loop
    -- A) Seguimiento del último aviso. Solo sin ediciones nuevas: si las hay, se envía un aviso nuevo (B) y este deja de importar.
    if r.pending_since is null and r.last_request_id is not null then
      v_failure := null;
      select status_code, timed_out, error_msg into v_status, v_timed_out, v_error
        from net._http_response where id = r.last_request_id;
      if found then
        if v_status between 200 and 299 then
          update eze_deploy.site_deploy set last_request_id = null, retries = 0,
                 last_result = format('aceptado por Vercel (HTTP %s)', v_status) where site_id = r.site_id;
          continue;
        end if;
        v_failure := case
          when coalesce(v_timed_out, false) then 'sin respuesta de Vercel (timeout de pg_net)'
          when v_status is null then 'error de conexión: ' || coalesce(left(v_error, 200), 'desconocido')
          else format('Vercel respondió HTTP %s', v_status) end;
      elsif eze_deploy.request_queued(r.last_request_id) then
        continue when r.last_requested_at > p_now - make_interval(secs => r.queue_timeout_seconds);
        -- La cola de pg_net no avanza: otro aviso quedaría detrás del mismo atasco y luego se enviarían ambos.
        update eze_deploy.site_deploy set last_request_id = null,
               last_result = 'sin enviar: la cola de pg_net no avanza; se reintentará con la próxima edición' where site_id = r.site_id;
        raise warning '[eze_deploy] El aviso % sigue en la cola de pg_net tras % s; revisar la extensión.', r.last_request_id, r.queue_timeout_seconds;
        continue;
      else
        continue when r.last_requested_at > p_now - make_interval(secs => r.response_timeout_seconds);
        v_failure := 'sin respuesta registrada por pg_net';
      end if;
      if r.retries < 3 then
        -- Se vuelve a armar como pendiente ya vencido: la próxima pasada envía un único aviso nuevo.
        update eze_deploy.site_deploy set last_request_id = null, retries = r.retries + 1, pending_since = p_now,
               last_change_at = p_now - make_interval(secs => r.quiet_seconds),
               last_result = format('%s; reintento %s de 3', v_failure, r.retries + 1) where site_id = r.site_id;
        raise warning '[eze_deploy] %; reintento % de 3.', v_failure, r.retries + 1;
      else
        update eze_deploy.site_deploy set last_request_id = null,
               last_result = format('%s; sin más reintentos hasta la próxima edición', v_failure) where site_id = r.site_id;
        raise warning '[eze_deploy] %; el Deploy Hook falló 4 veces, no se reintenta hasta la próxima edición.', v_failure;
      end if;
      continue;
    end if;
    -- B) Agrupación: espera quiet_seconds sin ediciones nuevas, salvo que la primera pendiente supere max_wait_seconds.
    continue when r.pending_since is null;
    continue when r.last_change_at > p_now - make_interval(secs => r.quiet_seconds)
              and r.pending_since > p_now - make_interval(secs => r.max_wait_seconds);
    select decrypted_secret into v_url from vault.decrypted_secrets where name = r.vault_secret_name;
    if v_url is null or v_url !~ '^https://api\.vercel\.com/v1/integrations/deploy/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+(\?[A-Za-z0-9=&_.-]*)?$' then
      update eze_deploy.site_deploy set last_result = 'sin enviar: el secreto falta o no es un Deploy Hook de Vercel' where site_id = r.site_id;
      raise warning '[eze_deploy] El secreto % falta o no es una URL de Deploy Hook de Vercel.', r.vault_secret_name;
      continue;
    end if;
    update eze_deploy.site_deploy
       set pending_since = null, last_change_at = null, last_requested_at = p_now,
           last_request_id = net.http_post(url := v_url, body := '{}'::jsonb, timeout_milliseconds := 10000),
           last_result = 'enviado; esperando respuesta de Vercel'
     where site_id = r.site_id;
    v_sent := v_sent + 1;
  end loop;
  return v_sent;
end $$;

revoke all on function eze_deploy.mark_sites_changed(uuid[]), eze_deploy.on_section_change(), eze_deploy.on_global_change(),
  eze_deploy.request_queued(bigint), eze_deploy.dispatch(timestamptz) from public, anon, authenticated;

-- 4) Registro del sitio de Claudia (el único que dispara despliegues) y tarea programada.
insert into eze_deploy.site_deploy (site_id, vault_secret_name)
values ('1875d747-0758-4c09-b5b3-935a6ace0249', 'claudia_vercel_deploy_hook')
on conflict (site_id) do update set vault_secret_name = excluded.vault_secret_name, enabled = true;

select cron.unschedule(jobid) from cron.job where jobname = 'eze-deploy-dispatch';
select cron.schedule('eze-deploy-dispatch', '* * * * *', 'select eze_deploy.dispatch()');

-- 5) Comprobación final: debe mostrar el sitio de Claudia habilitado, 2 triggers y 1 tarea.
select (select count(*) from eze_deploy.site_deploy where enabled)::int as sitios_registrados,
       (select count(*) from pg_trigger where tgname in ('eze_deploy_section_change', 'eze_deploy_global_change'))::int as triggers,
       (select count(*) from cron.job where jobname = 'eze-deploy-dispatch')::int as tareas;

commit;
