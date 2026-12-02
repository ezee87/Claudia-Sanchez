# Etapa 5B.2 · Contenido CMS inicial generado en el build

**Resultado.**
- **Primer render.** El build en modo CMS incluye el contenido de Supabase y React lo muestra desde el primer render, sin loaders.
- **Actualización.** En segundo plano se sigue consultando Supabase. Si hay cambios posteriores al build, se aplican todos juntos.
- **Errores.** Si Supabase falla en el navegador, se conserva el contenido del build. Si falla durante el build, el build se detiene.
- **Modo local.** El build con `VITE_CMS_LOCAL_ONLY=true`, que es el de producción, no consulta nada y queda como antes.

No hubo escrituras en Supabase, SQL, cambios en Vercel ni en Eze CMS, despliegues, commits ni push.

## Archivos modificados

| Archivo | Cambio |
|---|---|
| `scripts/cms-snapshot-plugin.mjs` (nuevo) | Plugin de Vite: lectura en build, validación, fallo explícito y módulo virtual `virtual:eze-cms-snapshot` |
| `vite.config.js` | Registra el plugin |
| `src/integration/eze-cms/cmsSnapshot.ts` (nuevo) | Acceso a la instantánea por `ruta::clave` y por global |
| `src/integration/eze-cms/virtual-snapshot.d.ts` (nuevo) | Tipo del módulo virtual |
| `src/integration/eze-cms/useCmsSection.ts` | Estado inicial = build sobre fallback local (`initialCmsState`). Se conserva ante error. Sin re-render si Supabase trae lo mismo (`applyRemoteContent`). `source` admite `'build'` |
| `src/integration/eze-cms/useCmsGlobal.ts` | Lo mismo para los globales |
| `src/integration/eze-cms/cmsRuntime.ts` | Entrega conjunta de las lecturas de un mismo render (`deliverTogether`) |
| `scripts/test-editorial.mjs` | Pruebas del plugin, la prioridad remoto > build > local y la entrega conjunta |
| `vercel.json` | `/newsletter` → `/articulos` permanente (308). Se conserva `/disena-tu-futuro` → `/diseno-de-carrera`. **No desplegado** |

No se modificaron componentes, textos, imágenes, estilos ni dependencias.

## Cómo funciona el contenido del build

- **Cuándo consulta.** Al compilar (`vite build`), el plugin aplica la misma regla de modo que `cmsMode.ts`; un test verifica que coincidan:
  - **`VITE_CMS_LOCAL_ONLY=true`** (producción actual): ninguna consulta y la instantánea vale `null`.
  - **Variable sin definir o en `false`** (modo CMS): lee de Supabase.
  - **`vite dev`:** nunca consulta y la instantánea vale `null`; el desarrollo sigue como en 5A.
- **Qué lee.** Toma las claves del manifiesto: **las 10 páginas vigentes, 55 secciones y los 2 globales**. Usa solo las RPC públicas `get_public_section` y `get_public_site_global`.
  - El contenido no se duplica a mano en el repositorio.
  - `carrera` y `newsletter` no están en el manifiesto.
  - Las secciones heredadas `/::navbar` y `/::footer`, que siguen en Supabase pero el sitio no usa, tampoco se leen.
- **Credenciales.** Usa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (clave publicable), las mismas que ya viajan en el bundle. El plugin **rechaza** URLs sin HTTPS, claves `sb_secret_` y JWT con rol distinto de `anon`.
- **Validación.** Cada lectura debe devolver exactamente 1 fila con `content` objeto. Con 8 lecturas en paralelo, timeout de 15 s y hasta 3 intentos ante red o 5xx, tarda unos 3 s en el build.
- **Uso en React.** El contenido se combina sobre el fallback local con `mergeCmsContent`, de modo que un campo que falte en Supabase conserva el valor local.

## Actualización en segundo plano

1. React pinta el contenido del build.
2. Cada sección lanza su RPC como antes (el modo local sigue sin lanzar ninguna).
3. Las lecturas iniciadas en el mismo render se **entregan juntas**. Cuando llega la última, o a los 2,5 s como máximo, todas aplican su resultado y React las agrupa en un solo render.
4. Si el contenido remoto es igual al del build, se conserva el mismo objeto y los componentes no vuelven a renderizar.
5. Si una lectura falla o no trae fila, esa sección **mantiene el contenido del build**.

**Limitación de la entrega conjunta.** Agrupa por render, no por página completa. Los componentes que se montan después (por ejemplo, tras navegar) forman su propio grupo. Además, una lectura lenta retrasa al resto de su grupo hasta 2,5 s; pasado ese tope, cada lectura se aplica al llegar. Agrupar por página exigiría una RPC nueva en Supabase, lo que quedaba fuera de alcance.

## Pruebas

| # | Comprobación | Resultado |
|---|---|---|
| 1 | Build local (`VITE_CMS_LOCAL_ONLY=true`) | Correcto, **0 consultas** durante el build (registradas con un preload de `fetch`). Compila `true` y no incluye contenido CMS. En el navegador, 0 RPC de secciones o globales |
| 2 | Build CMS (variable sin definir y `=false`) | 57 lecturas (55 + 2), todas `POST` de RPC públicas. **El contenido incluido es igual al de Supabase en vivo en 57 de 57.** Solo contiene las 10 rutas vigentes |
| 3 | Primer render con contenido del build | Build con marcas en `/::hero.title` y `institutional-footer.line`, y RPC bloqueadas. **El primer texto pintado ya contiene ambas marcas** y las conserva, con 0 errores de JS |
| 4 | Actualización desde Supabase | Con las RPC demoradas 2 s, primero se pintan las marcas del build y a los ~2,5 s se reemplazan por el valor de Supabase, una sola vez y sin estados intermedios |
| — | Entrega conjunta | Con el hero demorado 1,5 s y el footer 0,1 s, **ambos cambian en el mismo instante** (0 ms de diferencia) |
| 5 | Fallback | 500 en `/::hero`, o sección sin fila: el hero conserva el contenido del build y el resto se actualiza. Build CMS sin Supabase (`/empresas`): DOM idéntico al build local. Las pruebas unitarias cubren campo faltante → valor local |
| 6 | Testimonios | Inicio: Aldo, Dulce, Eduardo. Personas: Manuel, Ovidio, Eduardo. Empresas: Ana Cristina, Pedro, Ricardo. Diseño de Carrera: Aldo, José, Manuel. Cada uno en su sección y en orden |
| 7 | Artículos | Listado y detalle cargan con su RPC habitual. Sin cambios en los 18 artículos |
| 8 | Consola | 0 errores y 0 advertencias en todas las rutas, en ambos builds |
| 9 | Diseño, animaciones y responsive | Build CMS frente a build local: **DOM y título idénticos en 20 de 20** (10 rutas en escritorio 1440 px y móvil 390 px). No se repitieron capturas porque no se tocó código de presentación |
| 10 | Producción | El build con `VITE_CMS_LOCAL_ONLY=true` queda en 205,5 KB gzip (antes 205,3), compila `true` y no hace consultas. Vercel y sus variables no se tocaron. La web publicada sigue igual |
| — | `npm test` y `npm run typecheck` | Correctos. 6 casos de error de build y validación de claves cubiertos |
| — | Escrituras | Ninguna: en el build y en el navegador solo hubo `POST /rest/v1/rpc/get_*` |

## Tamaño adicional del bundle

| Build | JS | gzip |
|---|---|---|
| Local (`true`, como producción) | 650,4 KB | 205,5 KB (+0,2 KB por el código nuevo) |
| CMS | 690,6 KB | **216,0 KB (+10,5 KB)** |

El build tarda unos 3 s más en modo CMS.

## Comportamiento ante errores

| Situación | Resultado |
|---|---|
| Supabase no responde o devuelve 5xx durante el build | 3 intentos por lectura y luego **el build falla** con `[eze-cms] Build detenido…` y la lista de lecturas fallidas. No se generan archivos, y en Vercel seguiría en línea el despliegue anterior. Probado: salida 1, sin `dist` |
| Falta una sección o un global (0 filas, por ejemplo si se ocultó en el CMS) o llega una fila sin `content` | El build falla y lo indica |
| Faltan las variables o la clave no es pública | El build falla |
| Supabase falla en el navegador | Se mantiene el contenido del build, sin errores de JS |

## Limitaciones conocidas

1. **El contenido inicial no siempre está al día.** Si Claudia edita después del último build, cada visitante ve primero la versión del build y, cuando Supabase responde (≈0,5–1 s, o hasta 2,5 s si una lectura se demora), la nueva. Esto dura hasta el próximo build. **Hoy no hay rebuild automático:** sin Deploy Hook, la ventana dura hasta el siguiente despliegue manual.
2. **Ocultar una sección en el CMS hace fallar el build.** La RPC no devuelve secciones ocultas y el plugin lo trata como falta. Es deliberado, para no publicar en silencio el contenido local. Si se quiere permitir ocultar secciones, hay que decidir qué debe mostrar el sitio en ese caso; hoy, en el navegador, muestra el contenido local.
3. **Agrupación por render, no por página** (ver arriba).
4. **El build CMS depende de Supabase.** Si Supabase está caído, no se puede desplegar en modo CMS hasta que vuelva.
5. **SEO sin cambios.** El HTML inicial sigue vacío hasta ejecutar JS; esto no empeora respecto de hoy.
6. **Desarrollo.** `npm run dev` no usa la instantánea: muestra local → Supabase como en 5A. Para ver el comportamiento real hay que hacer un build en modo CMS y servirlo con `vite preview`.

## Qué falta antes de activar el CMS en producción (requiere autorización)

1. **Commit** de las Etapas 2 a 5B.2.
2. **Vercel:** cambiar `VITE_CMS_LOCAL_ONLY` a `false` (o quitarla) y redeplegar. El build leerá Supabase y fallará si no puede. Con ese despliegue también entra el 308 de `/newsletter`.
3. **Verificar** el despliegue: paridad visual, consola, fallback, `/newsletter` → 308 y `/disena-tu-futuro` → 308.
4. **Opcional, recomendado:** Deploy Hook y trigger en Supabase, filtrados por el sitio de Claudia, para recompilar tras cada edición y acortar la ventana de la limitación 1.
5. **Decidir** si se admite ocultar secciones (limitación 2).
6. **Pendientes previos:** `preview_url`, acceso de edición de Claudia y, si se quiere, retirar `/::navbar` y `/::footer` heredadas.
