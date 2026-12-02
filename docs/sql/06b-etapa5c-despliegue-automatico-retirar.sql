-- Etapa 5C · Retiro completo del despliegue automático. PREPARADO, NO EJECUTADO.
-- Quita la tarea programada, los dos triggers y el esquema eze_deploy. No toca secciones, globales, páginas ni artículos.
-- Para solo pausar, sin desinstalar:  update eze_deploy.site_deploy set enabled = false;

begin;

select cron.unschedule(jobid) from cron.job where jobname = 'eze-deploy-dispatch';
drop trigger if exists eze_deploy_section_change on public.sections;
drop trigger if exists eze_deploy_global_change on public.site_globals;
drop schema if exists eze_deploy cascade;

select (select count(*) from pg_trigger where tgname like 'eze_deploy_%')::int as triggers_restantes,
       (select count(*) from cron.job where jobname = 'eze-deploy-dispatch')::int as tareas_restantes,
       (to_regnamespace('eze_deploy') is null) as esquema_retirado;

commit;

-- Aparte, si se quiere: borrar el secreto (delete from vault.secrets where name = 'claudia_vercel_deploy_hook';)
-- y eliminar el Deploy Hook en Vercel (Settings → Git → Deploy Hooks), lo que invalida la URL.
