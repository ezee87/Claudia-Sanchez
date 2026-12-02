# Etapa 5C · Preparación de producción y despliegues automáticos

**Estado: listo para activar, pendiente de autorización.** El código del modo CMS no cambió desde la Etapa 5B.2 y sigue validado.

Para activar en producción hacen falta tres cosas:
- un commit con push;
- **un solo cambio de variable en Vercel** (`VITE_CMS_LOCAL_ONLY`);
- si se quieren despliegues automáticos, el Deploy Hook más el SQL preparado.

En esta etapa no hubo escrituras en Supabase, SQL remoto, cambios en Vercel ni en Eze CMS, Deploy Hooks, despliegues, commits ni push.

**Archivos nuevos de esta etapa:**
- `docs/sql/06-etapa5c-despliegue-automatico.sql` (instalación, **no ejecutada**);
- `docs/sql/06b-etapa5c-despliegue-automatico-retirar.sql` (retiro);
- este informe.

## 1. Configuración revisada

| Elemento | Estado |
|---|---|
| **Variables en Vercel** | `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` ya están en producción: el bundle publicado `index-XHxkDVWy.js` contiene `https://mqzapvdhzncwfpewxtxx.supabase.co` y `sb_publishable_Cl1Bvc…`, los mismos valores que `.env.local`. `VITE_CMS_LOCAL_ONLY` está en `true` (compila `` oC(`true`,!1) ``). `VITE_EZE_CMS_ORIGIN` no está en el bundle publicado |
| **Vite / build** | `npm run build` → `vite build`, sin `buildCommand` propio en `vercel.json`. El plugin `cms-snapshot-plugin.mjs` consulta solo en modo CMS. Necesita Node ≥ 18 (`fetch`, `AbortSignal.timeout`); el valor por defecto de Vercel lo cumple |
| **Contenido del build** | 55 secciones + 2 globales de las 10 páginas vigentes, iguales a Supabase en vivo (57/57, comprobado hoy) |
| **Rutas** | `vercel.json`: `/disena-tu-futuro` → `/diseno-de-carrera` y `/newsletter` → `/articulos`, ambas permanentes (308), antes del rewrite SPA. `/newsletter/:slug` sigue resuelto por React (`LegacyArticleRedirect`) |
| **Supabase** | Solo RPC públicas de lectura con la clave publicable. El plugin rechaza `sb_secret_` y `service_role` |
| **Fallback** | En el navegador, ante error, se conserva el contenido del build. En el build, ante error, el build falla y Vercel mantiene el despliegue anterior |
| **Artículos** | Sin cambios: se leen en el navegador con `get_published_articles` (18 publicados). No forman parte del contenido del build, así que publicar un artículo **no necesita** un nuevo despliegue |

**Importante para el commit:** Vercel compila desde Git y hay archivos de las Etapas 2 a 5C sin versionar. Entre ellos, `scripts/cms-snapshot-plugin.mjs`, `src/integration/eze-cms/cmsSnapshot.ts` y `virtual-snapshot.d.ts`.

- **Si falta alguno**, el build falla: `vite.config.js` importa el plugin. No llega a publicarse una versión incompleta.
- **No deben versionarse** `.env.local`, `.env.development.local` ni `claudia-cms-backup-*.json`, que ya están ignorados.

## 2. Variables exactas en Vercel

| Variable | Entorno | Valor | Acción |
|---|---|---|---|
| `VITE_CMS_LOCAL_ONLY` | Production | `false` | **Único cambio necesario** (hoy `true`) |
| `VITE_SUPABASE_URL` | Production | `https://mqzapvdhzncwfpewxtxx.supabase.co` | Ya existe, no tocar |
| `VITE_SUPABASE_ANON_KEY` | Production | clave `sb_publishable_…` actual | Ya existe, no tocar |
| `VITE_EZE_CMS_ORIGIN` | Production | origen exacto del CMS publicado | **Opcional**: solo para usar la vista previa del CMS sobre la web publicada. No hace falta para activar |
| `VITE_CMS_LOCAL_ONLY` en Preview | Preview | `false` o `true` | A decidir. Sin definir, los previews compilan en modo CMS y dependen de Supabase |

**La URL del Deploy Hook no va en Vercel ni en ninguna variable `VITE_`.** Solo se guarda en Supabase Vault.

## 3. Procedimiento de activación (por fases, cada una con tu autorización)

**Fase 0 · Código nuevo con producción todavía en modo local**
1. Commit y push a `main` con `VITE_CMS_LOCAL_ONLY=true` todavía en Vercel. El despliegue automático de Git publica el código nuevo sin cambiar el contenido.
2. Verificar:
   - el log del build dice `[eze-cms] Modo local … sin consultas a Supabase`;
   - la web se ve igual;
   - `curl -I /newsletter` → 308 a `/articulos`;
   - `/disena-tu-futuro` → 308.

**Fase 1 · Activación del modo CMS**
1. Vercel → Settings → Environment Variables → `VITE_CMS_LOCAL_ONLY` (Production) = `false`.
2. Deployments → último de producción → Redeploy. Las variables nuevas solo se aplican con un build nuevo.
3. Verificar:
   - el log dice `[eze-cms] Contenido CMS incluido: 55 secciones y 2 globales`;
   - el bundle compila `void 0`/`false` en lugar de `true`;
   - mismas páginas, testimonios en orden, artículos, consola limpia;
   - una edición de prueba en Eze CMS aparece al recargar, porque el navegador la lee de Supabase. Después se restaura.

**Fase 2 · Despliegues automáticos (ver §5 y §8)**
1. Crear el Deploy Hook.
2. Guardarlo en Vault.
3. Habilitar `pg_net` y `pg_cron`.
4. Ejecutar `06-etapa5c-despliegue-automatico.sql`.
5. Probar con una edición.

## 4. Procedimiento de reversión

| Qué revertir | Cómo | Efecto |
|---|---|---|
| Producción, inmediato | Vercel → Deployments → despliegue anterior → **Instant Rollback** | Segundos, sin build. Ojo: tras un Instant Rollback, Vercel deja de asignar automáticamente los nuevos despliegues de producción (incluidos los del Deploy Hook) hasta que se promueva uno o se deshaga el rollback. Sirve como «congelar» |
| Modo CMS | `VITE_CMS_LOCAL_ONLY=true` + Redeploy | Vuelve al contenido local del repositorio, como hoy |
| Despliegues automáticos, pausa | `update eze_deploy.site_deploy set enabled = false;` | Deja de marcar y de enviar. Se reanuda con `true` |
| Despliegues automáticos, retiro | `06b-etapa5c-despliegue-automatico-retirar.sql`. Además, borrar el Deploy Hook en Vercel, lo que invalida la URL, y opcionalmente el secreto de Vault | Quita la tarea, los 2 triggers y el esquema `eze_deploy`. No toca contenido |
| Contenido editado por error | Corregirlo en Eze CMS (se despliega solo) o, si hiciera falta, una restauración por SQL desde un respaldo nuevo | — |

## 5. Arquitectura recomendada para los despliegues automáticos

**Flujo:** Eze CMS guarda → `UPDATE` en `public.sections` o `public.site_globals` → un trigger marca «pendiente» → `pg_cron` revisa cada minuto → `pg_net` hace POST al Deploy Hook de Vercel (URL en Vault) → Vercel compila, el build lee Supabase y se publica.

**Componentes:** todos son de Supabase y no hay servicios nuevos.
- extensiones `pg_net` y `pg_cron`;
- Vault;
- un esquema privado `eze_deploy` con una tabla de estado y 4 funciones;
- 2 triggers;
- 1 tarea programada.

Eze CMS no se modifica: todas sus escrituras (editor de secciones, `update_site_global_field`, colecciones, `sync_site_manifest`) terminan en un `UPDATE` de esas dos tablas.

**Alternativas descartadas:**
- **Database Webhooks de Supabase.** Hacen una llamada por fila, sin agrupar: una sincronización del manifiesto que cambie 40 secciones serían 40 builds. No pueden filtrar `sections` por sitio, porque `site_id` está en `pages`. Además, la URL queda visible en la definición del trigger.
- **Edge Function.** Agrega un componente que desplegar y mantener, y aun así necesita un trigger y un programador para agrupar.

**Garantías del diseño** (todas probadas localmente, §7):
- **Solo el sitio de Claudia.** Solo reaccionan los sitios registrados en `eze_deploy.site_deploy`, y se registra únicamente `1875d747-…`. Los cambios de otros sitios no hacen nada.
- **Solo cambios de contenido.** Marca cuando cambian `content`, `visible`, `key` o `page_id` de una sección, o `content`, `key` o `site_id` de un global. **No reacciona** a:
  - lecturas;
  - artículos;
  - páginas;
  - cambios solo de `updated_at` o `settings`;
  - guardados con contenido idéntico (por ejemplo, una sincronización sin cambios).
- **Sin ciclos.** El build solo lee y la tarea solo escribe en `eze_deploy`, que no está vigilada.
- **El CMS nunca falla por esto.** El trigger solo actualiza una fila de estado y no llama a la red. Si algo se rompe, la edición se guarda igual y queda un aviso en el log.
- **Hook privado.** La URL vive en Vault y se valida contra el formato `https://api.vercel.com/v1/integrations/deploy/…`. El esquema, la tabla y las funciones no son accesibles para `anon` ni `authenticated`, y RLS está activo sin políticas.
- **Reintentos.** Si Vercel responde algo distinto de 2xx, reintenta hasta 3 veces; después espera a la próxima edición.

## 6. Cómo se agrupan las ediciones

- Cada edición actualiza `last_change_at`. La primera edición pendiente fija `pending_since`.
- La tarea corre cada minuto y envía **un solo aviso** cuando se cumple una de dos condiciones:
  - pasaron **120 s sin ediciones nuevas**;
  - pasaron **600 s desde la primera edición pendiente**, aunque se siga editando.
- **Resultado:**
  - una sesión de edición normal produce un build que empieza 2–3 min después del último guardado;
  - con ediciones continuas, como máximo un build cada ~10 min;
  - una edición hecha durante un build vuelve a marcar y produce otro build al terminar la espera, así que no se pierde.
- Los tiempos se ajustan sin redesplegar: `update eze_deploy.site_deploy set quiet_seconds = …, max_wait_seconds = …;`.

## 7. Validaciones de esta etapa

| # | Comprobación | Resultado |
|---|---|---|
| 1 | Build CMS | Correcto: 57 lecturas públicas, `55 secciones y 2 globales` |
| 2 | Contenido inicial igual a Supabase | 57/57 iguales al estado en vivo de hoy |
| 3 | Primer render y actualizaciones | Con las RPC bloqueadas, el primer texto pintado trae el contenido del build. Con Supabase demorado, se actualiza una vez y en conjunto (0 ms entre hero y footer). Ante un 500 o sin fila, se conserva el contenido del build |
| 4 | Artículos | 18 publicados. Listado y detalle cargan |
| 5 | Redirecciones | `vercel.json` válido: dos redirecciones permanentes (308) antes del rewrite. `/newsletter` en el build lleva a `/articulos` (React). El 308 de Vercel solo se verifica tras desplegar (Fase 0) |
| 6 | Supabase caído en el build | Salida 1, `[eze-cms] Build detenido…`, sin archivos generados |
| 7 | Sin cambios inesperados | Build CMS frente a build local: DOM idéntico en `/`, `/empresas`, `/diseno-de-carrera`, `/articulos`, detalle de artículo y `/newsletter`. Consola limpia, testimonios en orden, 0 consultas a páginas antiguas. El build local hace 0 consultas en build y en navegador. La batería completa de escritorio y móvil no se repitió porque el código no cambió desde 5B.2 |
| — | `npm test`, `npm run typecheck` | Correctos |
| — | **SQL de despliegue automático** | **25/25 pruebas** en PostgreSQL 17 real (local, embebido). `pg_net`, `pg_cron` y Vault están **simulados**: tabla de respuestas, registro de envíos y lista de tareas. Ver el detalle debajo |

Lo que cubren las 25 pruebas del SQL:
- **Instalación:** aborta sin secreto o con una URL que no es de Vercel; no modifica datos; es idempotente.
- **Qué marca y qué no:** no marcan los cambios de `updated_at` o `settings`, el contenido idéntico, otro sitio, los artículos ni las lecturas; sí marcan las secciones y los globales de Claudia.
- **Agrupación:** 10 ediciones dan 1 aviso a los 120 s; la espera máxima es de 600 s; sin ediciones no se reenvía.
- **Respuesta de Vercel:** con 500 reintenta 3 veces; con 201 queda limpio; si la respuesta aún no llegó, no duplica.
- **Permisos:** un usuario del CMS sin permisos edita normalmente y no ve ni ejecuta nada de `eze_deploy`.
- **Robustez:** con el estado roto la edición se guarda igual; con un secreto inválido no envía nada; la pausa funciona.
- **Retiro:** quita todo y no toca datos.

**Aviso: cambios ajenos a esta etapa.** Mientras se cerraba este informe, otro proceso o una edición manual modificó archivos de artículos y SEO (desde las 16:26):
- modificados: `src/components/institutional/content.js`, `Seo.jsx`, `src/integration/eze-cms/useCmsArticles.js`, `cmsRuntime.ts` (`articleMediaUrl`);
- nuevos: `articleShared.js`, `src/utils/safeUrl.js` y `usePrivateDocument.js`.

No los hice ni los revisé. `npm test` y `typecheck` siguen pasando con ellos, pero **las validaciones de build y navegador de esta tabla son anteriores**. Antes de la Fase 0 hay que repetir el build CMS y la pasada corta en el navegador (artículos incluidos) con el código definitivo.

**No probado localmente** (se verifica al instalar):
- el comportamiento real de `pg_net`: envío tras el commit y respuestas en `net._http_response`, que se borran a las 6 h;
- que `pg_cron` ejecute la tarea con el rol `postgres`;
- el acceso a Vault desde la función.

## 8. Pasos manuales que deberás realizar (cuando los autorices)

1. **Commit y push** de las Etapas 2–5C (Fase 0), con la variable todavía en `true`. Verificar el despliegue y los 308.
2. **Vercel:** `VITE_CMS_LOCAL_ONLY` = `false` en Production y Redeploy (Fase 1). Verificar.
3. **Vercel:** Settings → Git → **Deploy Hooks** → crear «eze-cms», rama `main`. Copiar la URL sin pegarla en chats, archivos ni el repositorio.
4. **Supabase:** Database → Extensions → habilitar **pg_net** y **pg_cron**.
5. **Supabase SQL Editor**, en una ejecución aparte, con la URL real:
   `select vault.create_secret('<URL del Deploy Hook>', 'claudia_vercel_deploy_hook', 'Deploy Hook de Vercel · web de Claudia');`
6. **Supabase SQL Editor:** ejecutar `docs/sql/06-etapa5c-despliegue-automatico.sql`. La última fila debe mostrar `1 · 2 · 1`. Para ensayarlo antes, se puede cambiar el `commit;` final por `rollback;`.
7. **Prueba:** editar un texto en Eze CMS.
   - **En Supabase:** `select pending_since, last_change_at from eze_deploy.site_deploy;` debe mostrar la marca.
   - **En Vercel:** a los ~2–3 min aparece un despliegue desde el Deploy Hook y el texto nuevo llega desde el primer render.
   - **Restaurar el texto:** genera un segundo despliegue.
8. **Seguimiento ocasional:**
   - `select * from eze_deploy.site_deploy;` muestra el estado y los reintentos;
   - `select * from net._http_response order by created desc limit 5;` muestra las respuestas de Vercel;
   - Vercel envía un correo cuando falla un build.

## 9. Riesgos y limitaciones

1. **Ventana de desactualización.** Entre el guardado y el fin del build (≈2–3 min de espera más la duración del build), los visitantes ven el contenido del build anterior y, al responder Supabase (≈0,5–1 s), el nuevo. No se elimina por completo.
2. **Ocultar una sección hace fallar el build** (pendiente para una etapa posterior). El trigger también reacciona a `visible`, así que ocultar dispara un build que fallará. Vercel mantiene el despliegue anterior y avisa, así que el problema no pasa inadvertido.
3. **Builds fallidos** por Supabase caído o 3 avisos rechazados: no hay más reintentos hasta la próxima edición. Se resuelve con Redeploy manual. El contenido sigue llegando por el navegador mientras tanto.
4. **El Deploy Hook compila el último commit de `main`.** Si alguna vez se sube a `main` algo no listo, el próximo guardado de Claudia también lo publicaría. Igual ocurre hoy con la integración de Git.
5. **No hay rebuild** si se borra una página entera (el trigger no encuentra la página ya borrada) ni si cambian rutas o nombres de páginas. No son ediciones de contenido del CMS.
6. **Límites del plan de Vercel** (despliegues por día y minutos de build): con la agrupación, una sesión de edición son unos pocos builds.
7. **Instant Rollback** detiene la publicación automática de los builds nuevos hasta promover uno (§4).
8. **El build depende de Supabase:** si está caído no se puede desplegar en modo CMS.
9. Aún no se puede **ocultar secciones ni previsualizar el CMS sobre la web publicada** (`VITE_EZE_CMS_ORIGIN`, opcional).

Detenido aquí. No avanzo a la activación de producción sin autorización expresa.
