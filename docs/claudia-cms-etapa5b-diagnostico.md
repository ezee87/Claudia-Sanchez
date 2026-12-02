# Etapa 5B · Diagnóstico: carga inicial y páginas duplicadas

Solo diagnóstico. No se implementó nada.

No hubo escrituras en Supabase, SQL, cambios en Vercel, despliegues, commits ni push. Las únicas lecturas fueron las RPC públicas con la clave anon y GET a la web publicada. El repositorio de Eze CMS se leyó sin modificarlo.

---

## Parte 1 · Carga inicial

### Cómo funciona hoy

- **Arranque.** El sitio es una SPA de Vite. `index.html` llega con `<div id="root"></div>` vacío y un `<title>` fijo, y todo se pinta con JS.
- **Primer render.** Cada componente llama a `useCmsSection` o `useCmsGlobal` (`src/integration/eze-cms/`). El primer render usa siempre el **contenido local empaquetado**: `content.json` + `careerContent.js`, y los fallbacks de la landing.
- **Lectura y reemplazo.** Al montar, cada sección hace su propia RPC (`get_public_section`, una por sección, y `get_public_site_global` para la navegación y el footer). Cuando cada respuesta llega, su sección se reemplaza por separado.
- **Fallback.** Si la RPC falla o falta un campo, queda el valor local (`mergeCmsContent`).
- **Tiempos medidos.** Una RPC tarda 200–340 ms y 11 en paralelo unos 420 ms, medido desde Node. En el navegador se suma la carga del bundle y el preflight CORS. En la práctica, el contenido local queda visible entre medio segundo y un segundo tras el primer pintado.
- **Situación actual.** Hoy no se nota porque Supabase y local coinciden. **Apenas Claudia edite, todos los visitantes verán primero el texto empaquetado en el último despliegue**, que puede ser muy antiguo, y luego el nuevo. El cambio llega sección por sección.
- **Producción.** Con `VITE_CMS_LOCAL_ONLY=true` no consulta nada.

### Alternativas evaluadas

| | Qué hace | Visitante nuevo | Visitante recurrente | Tras una edición | Veredicto |
|---|---|---|---|---|---|
| **A. Mejorar el mecanismo actual** | Agrupar las lecturas de la página en un solo cambio de estado y lanzarlas antes de montar React | Ve el contenido local del último despliegue y luego el nuevo, en un solo salto | Igual | El salto ocurre **en cada visita** hasta que se redespliega | Reduce el parpadeo escalonado, pero no el contenido desactualizado. Insuficiente sola |
| **B. Caché del último contenido** (`localStorage`, *stale-while-revalidate*) | Muestra lo último que ese navegador vio y revalida | **Sin caché: igual que hoy** (contenido local y luego el nuevo) | Ve su última versión vista y luego la nueva | Solo protege a quien ya visitó. Lo que ese visitante vio puede ser viejo | Ayuda poco: la mayoría de las visitas de un sitio así son nuevas. Agrega estado por navegador y casos borde (almacenamiento bloqueado, contenido obsoleto con otra estructura) |
| **C. Contenido inicial generado en el build** | Al compilar, el build lee el CMS (RPC públicas) y empaqueta esa instantánea como contenido inicial. En el navegador se sigue revalidando como hoy | **Ve el contenido CMS del último build desde el primer render** | Igual | Hasta el siguiente build, todos ven la instantánea anterior y luego el nuevo. **Con un Deploy Hook automático, esa ventana se reduce a la duración del build** | **Recomendada.** No cambia de framework ni de hosting y no agrega loaders |
| **D. Renderizado dinámico** (funciones de Vercel o middleware que inyecta el contenido por petición) | HTML con el contenido vigente en cada visita | Contenido actual | Contenido actual | Inmediato, salvo la caché que se agregue para no pagar cada visita | Innecesaria: más costo, complejidad y puntos de falla. Si se cachea, reaparece el desfase |

**Prerenderizado HTML (variante de C).** Se puede generar HTML estático por ruta con `renderToString`, igual que ya hacen los tests SSR, y hidratar. Mejoraría SEO y primer pintado, pero agrega riesgos de hidratación con GSAP/motion y no es necesario para evitar el salto, porque eso lo resuelve la instantánea dentro del bundle. Queda como mejora posterior opcional.

### Recomendación: C + Deploy Hook + revalidación actual

1. **Instantánea en el build.**
   - Un plugin de Vite lee en `vite build` todas las secciones y globales públicos del sitio con la clave anon (57 secciones + 2 globales, sin la página heredada) y los expone como módulo virtual.
   - Peso: **43 KB, 12 KB gzip** (el bundle actual pesa 205 KB gzip).
   - En desarrollo, el módulo queda vacío: se mantiene el comportamiento de 5A.
2. **Contenido inicial = local + instantánea.**
   - `useCmsSection` y `useCmsGlobal` arrancan con `mergeCmsContent(fallbackLocal, instantánea[ruta][clave])` en lugar del fallback solo.
   - El fallback local sigue debajo para campos faltantes.
   - La lectura en el navegador **se mantiene** y corrige cualquier desfase sin redesplegar.
3. **Reconstrucción automática.**
   - Un trigger en Supabase sobre `sections` y `site_globals`, **filtrado por el `site_id` de Claudia**, llama vía `pg_net` al **Deploy Hook** de Vercel cuando cambia `content`.
   - Alternativa sin tocar Supabase: redesplegar a mano o con una tarea programada externa. Sin automatización la solución sigue funcionando, pero la ventana de desfase dura hasta el siguiente despliegue.
4. **Activar en producción.** `VITE_CMS_LOCAL_ONLY=false` en Vercel, en el mismo paso o después de verificar la instantánea con el modo local todavía activo.

**Sobre la prioridad pedida:**
- **Sin loaders.** Nada bloquea el render.
- **Experiencia visual.** El primer render ya trae el texto del CMS.
- **Actualización automática.** Por revalidación inmediata y por rebuild.
- **Rendimiento.** Más 12 KB gzip y las mismas RPC que hoy.
- **Mantenimiento.** Un plugin, dos hooks y un trigger.
- **Costo.** Solo builds de Vercel ya incluidos en el plan, uno por guardado.

### Limitaciones reales (cuándo puede verse contenido desactualizado)

La solución **no elimina por completo** el contenido desactualizado. Puede aparecer en estos casos:

1. **Entre que Claudia guarda y termina el nuevo build** (aprox. 1–3 min): un visitante que entra en ese lapso ve la versión anterior y, al llegar la RPC (≈0,5–1 s), la nueva. Es el mismo salto de hoy, pero limitado a esos minutos.
2. **Si el build falla o el hook no se dispara:** sigue en línea el despliegue anterior, con su instantánea, y el salto se repite hasta el siguiente build correcto. La revalidación lo corrige en cada visita.
3. **Si Supabase no responde:** se muestra la instantánea del último build, no el fallback del repo. Es lo más reciente disponible, pero puede no incluir la última edición.
4. **Pestañas ya abiertas** con un bundle anterior: ven la instantánea vieja hasta navegar, porque cada página vuelve a leer el CMS al montarse.
5. **Muchas ediciones seguidas** disparan varios builds. Vercel los encola o cancela, y queda vigente el último. Conviene no bajar de un build por guardado; si molesta, agregar un retardo.

**Otros riesgos:**
- **Build dependiente de Supabase.** Si la lectura falla durante un build, conviene **hacer fallar el build** (Vercel mantiene el despliegue anterior) en lugar de publicar sin instantánea. Otra opción es caer al contenido local con un aviso. Hay que decidirlo.
- **SEO.** No mejora ni empeora respecto de hoy: el HTML sigue vacío hasta ejecutar JS, salvo que luego se haga el prerender.
- **Secreto en Supabase.** La URL del Deploy Hook es secreta y quedaría guardada en Supabase (Vault o el cuerpo de la función). Quien la tenga solo puede disparar builds.

### Archivos a modificar y cambios externos

| Dónde | Cambio |
|---|---|
| `vite.config.js` | Registrar el plugin de instantánea |
| `scripts/cms-snapshot-plugin.mjs` (nuevo) | Lectura de RPC públicas en build, validación de forma y módulo virtual |
| `src/integration/eze-cms/cmsSnapshot.ts` (nuevo) | Acceso tipado a la instantánea |
| `src/integration/eze-cms/useCmsSection.ts`, `useCmsGlobal.ts` | Estado inicial = fallback + instantánea (si no es modo local) |
| `scripts/test-editorial.mjs` | Pruebas de prioridad: remoto > instantánea > local |
| **Supabase** | Solo para la automatización: trigger y función con `pg_net` hacia el Deploy Hook, filtrados por el sitio de Claudia. Requiere SQL y tu autorización |
| **Vercel** | Crear el Deploy Hook. Cambiar `VITE_CMS_LOCAL_ONLY` cuando se active. Las variables `VITE_SUPABASE_*` ya existen, porque los artículos funcionan en producción |
| Eze CMS | Sin cambios |

---

## Parte 2 · Páginas duplicadas

### Registros en Supabase (respaldo de la Etapa 4)

| Página | id | Ruta | Secciones | Detalle |
|---|---|---|---|---|
| `carrera` («Diseña tu futuro») | `f34fbdd8-b7ee-4dbd-afc8-829feb235ff2` | `/disena-tu-futuro` | 9, todas visibles: hero, situations, testimonials, approach, life, about, closing, site-header, site-footer | Las RPC públicas todavía las devuelven. hero y testimonials referencian imágenes del bucket `page-images` bajo el id de esta página |
| `newsletter` | `da04f57b-a0ee-42f7-8b83-17c45ae75513` | `/newsletter` | 0 | Solo el registro de la página |

### Referencias encontradas

| Lugar | Hallazgo | ¿Usa la página antigua? |
|---|---|---|
| Rutas de React (`src/App.jsx`) | `/disena-tu-futuro` → `<Navigate>` a `/diseno-de-carrera`. `/newsletter` y `/newsletter/:slug` → `LegacyArticleRedirect` a `/articulos[/:slug]`, conservando query y hash | No: solo redirigen |
| Vercel (`vercel.json`) | 308 `/disena-tu-futuro` → `/diseno-de-carrera` (comprobado en vivo). **`/newsletter` no tiene redirección de servidor**: responde 200 (SPA) y redirige recién en el navegador | — |
| Navegación, footer, enlaces internos | Ninguno apunta a las rutas antiguas | No |
| Contenido en Supabase | En el respaldo previo a 4B había dos enlaces a `/disena-tu-futuro` (`/gracias::neutral.cta.href` y `/personas::servicios` ítem 3). **La Etapa 4B los corrigió**: hoy apuntan a `/diseno-de-carrera` y a WhatsApp | No |
| Contenido local | `content.json` línea 587 aún tiene `/gracias … href: "/disena-tu-futuro"`, pero `careerContent.js` lo sobrescribe con `/diseno-de-carrera` y el manifiesto lleva este valor | No (resto inerte) |
| Manifiesto | No contiene `carrera` ni `newsletter`. `validate-editorial.mjs` y `editorial-manifest.mjs` impiden que reaparezcan. El `_id: 'carrera'` del manifiesto y de `site.js` es un ítem de la sección «situations», no la página | No |
| Lecturas de la landing | `/diseno-de-carrera` pide sus secciones con su propia ruta. En 5A no hubo ninguna lectura de `/disena-tu-futuro` | No |
| Artículos (18) | Sin enlaces a `/newsletter`, a `/disena-tu-futuro` ni al dominio propio. Sus enlaces van a LinkedIn (`source_url`), a un formulario de Google y a imágenes de `article-media` | No |
| Código muerto | `src/pages/NewsletterPage/` y `NewsletterArticlePage/` solo reexportan `LegacyArticleRedirect` y nadie los importa. `scripts/cms-backup.mjs` todavía lista ambas rutas para respaldar | — |

### Función real de `/newsletter`

- En el commit inicial (`b2c7ca0`), `/newsletter` y `/newsletter/:slug` eran **marcadores «Página pendiente de desarrollo»**, sin contenido.
- Desde `48c0a8c` redirigen a `/articulos`.
- La propia sección `/articulos::intro` se presenta como el newsletter: «How to Thrive Beyond 40 · Un newsletter para líderes…». Los 18 artículos son las ediciones publicadas en LinkedIn.
- En el CMS, la página `newsletter` nunca tuvo secciones.

Su destino real es, por lo tanto, `/articulos`. Para `/newsletter/:slug` no consta que haya existido ningún artículo publicado con esa URL, así que mantener el mismo slug en `/articulos/:slug` es razonable: si no existe, la página de artículo muestra «no disponible».

### Respuestas

1. **¿Alguna parte del sitio usa las páginas antiguas?** No. Ni el código, ni el manifiesto, ni el contenido vigente, ni los artículos.
2. **¿Estuvieron o están accesibles?**
   - `/disena-tu-futuro`: fue una página real hasta `48c0a8c` y hoy responde **308** hacia `/diseno-de-carrera`.
   - `/newsletter`: hoy responde **200** y redirige en el navegador; antes fue un marcador sin contenido.
   - En ambos casos, las **secciones de `carrera` siguen siendo legibles por la RPC pública**, aunque ninguna página las muestre.
3. **¿Conviene redirigir?**
   - `/disena-tu-futuro`: ya está resuelto.
   - `/newsletter`: recomiendo **agregar en `vercel.json` un 308 `/newsletter` → `/articulos` y `/newsletter/:slug` → `/articulos/:slug`**. Es coherente con la otra ruta y con lo que ya hace React, y para buscadores es mejor que un 200. La prioridad es baja.
   - Conviene mantener las redirecciones de React.
4. **¿Qué registros eliminar?**
   - `pages` `carrera`, con sus 9 `sections`.
   - `pages` `newsletter`, sin secciones.
   - Nada más: ni globales, ni `site_modules` (solo `articles`), ni artículos.
5. **¿La sincronización podría recrearlas?** **No.**
   - `sync_site_manifest` solo inserta o actualiza las páginas presentes en el manifiesto, por `(site_id, key)`, y nunca elimina.
   - El manifiesto no las contiene y las validaciones impiden reincorporarlas.
   - Solo volverían si alguien importara un manifiesto antiguo que las incluya.
6. **Consecuencias para los datos:**
   - **Contenido.** Se pierde el contenido de `carrera`, que es la versión anterior de la landing y ya fue reemplazada por `diseno-de-carrera`. Queda en los respaldos (`backup.json` de la Etapa 4).
   - **Imágenes.** Las de `page-images` bajo el id de `carrera` **quedan huérfanas** en el bucket público. La política no permite borrarlas ni modificarlas desde el CMS: son inmutables por diseño. Ninguna sección vigente las usa. No rompe nada, solo ocupa espacio.
   - **Borrado en cascada.** Eze CMS **no tiene función para borrar páginas** (solo artículos), así que la limpieza sería por SQL. Las tablas base no están en las migraciones del repositorio, por lo que **no consta si `sections.page_id` borra en cascada**. El procedimiento debe borrar las secciones explícitamente y verificarlo.
   - **Otras páginas.** Las `position` de las demás quedan con huecos (4 y 6). Es inofensivo: el CMS ordena por posición.
   - **Web publicada.** No le afecta, porque no lee estas páginas.

### Procedimiento seguro de limpieza (para cuando se autorice)

1. **Respaldo nuevo** con `docs/sql/05-etapa4-respaldo.sql` (Q1 + Q3), ejecutado por vos.
2. **SQL de ensayo** con `ROLLBACK`, con la técnica de la Etapa 4B:
   - bloqueo del sitio;
   - comprobación de ids, `key` y `route` exactos;
   - comprobación de que `carrera` tiene exactamente las 9 secciones del respaldo con su contenido sin cambios y de que `newsletter` tiene 0 secciones;
   - borrado de las 9 `sections` por id y de las 2 `pages` por id;
   - verificación posterior: 10 páginas, 57 secciones, globales y artículos intactos, y ninguna otra fila tocada (`age(xmin)`).
3. **Revisión del resultado** del ensayo y, con tu autorización, ejecución de la versión con `COMMIT`.
4. **SQL de reversión** generado desde el respaldo (reinserta las 2 páginas y las 9 secciones con sus ids originales).
5. **Ajustes locales:**
   - quitar `/disena-tu-futuro` y `/newsletter` de `scripts/cms-backup.mjs`;
   - borrar el código muerto de `src/pages/Newsletter*`;
   - limpiar el `href` inerte de `content.json`.

   Las redirecciones de React y de Vercel **se conservan**.

### Qué se conserva

- `diseno-de-carrera` (`/diseno-de-carrera`) y sus 10 secciones.
- `articulos`, `articulo` (`/articulos/:slug`), el módulo `articles` y los 18 artículos.
- Las redirecciones `/disena-tu-futuro` (Vercel y React) y `/newsletter[/:slug]` (React, y Vercel si se agrega).
- Las validaciones que impiden reintroducir las páginas antiguas en el manifiesto.

---

## Plan de implementación propuesto

| Orden | Cambio | Pruebas |
|---|---|---|
| 1 | Limpieza de páginas duplicadas (respaldo → ensayo → commit autorizado), antes de la instantánea para que esta no las lea | Verificación de solo lectura: 10 páginas y 57 secciones, rutas vigentes idénticas, RPC de `/disena-tu-futuro` sin filas |
| 2 | Ajustes locales de la parte 2 y 308 de `/newsletter` en `vercel.json` (este entra en producción con el próximo despliegue) | `npm test`. Comprobar que `/newsletter` y `/newsletter/x` siguen llevando a `/articulos` |
| 3 | Plugin de instantánea y hooks con estado inicial desde la instantánea, todavía con `VITE_CMS_LOCAL_ONLY=true` en Vercel | Tests unitarios de prioridad (remoto > instantánea > local). Build local en modo CMS con las RPC **bloqueadas**: debe verse el contenido de Supabase. Build con una RPC modificada: el primer render ya trae la instantánea y se actualiza al valor nuevo sin estados intermedios. Paridad de DOM y capturas con 5A en escritorio y móvil. Build con Supabase caído: falla (o cae al local, según lo que se decida) |
| 4 | Deploy Hook en Vercel y trigger en Supabase, con ensayo SQL previo | Una edición real desde Eze CMS dispara un único build y, al terminar, el nuevo contenido aparece desde el primer render. Editar otro sitio no dispara nada |
| 5 | Activación en producción: `VITE_CMS_LOCAL_ONLY=false` y despliegue | Paridad con la web actual, sin errores de consola. Medición del primer pintado. Prueba de fallback |

**Opcional, después:** prerender HTML por ruta (SEO) y la instantánea de artículos para que el listado no espere la RPC.

Detenido aquí, a la espera de revisión y autorización.
