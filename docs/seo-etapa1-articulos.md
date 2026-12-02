# SEO · Etapa 1: HTML de artículos en el servidor

Fecha: 2026-10-28. Referencia: [seo-diagnostico.md](seo-diagnostico.md).

## Qué cambia

Las URLs `/articulos/:slug` dejan de servir el `index.html` vacío de la SPA. Ahora las atiende una función de Vercel que devuelve HTML completo sin necesidad de ejecutar JavaScript. La SPA, el CMS y el resto de las rutas no cambian.

```
/articulos/:slug ──rewrite──▶ api/articulo.js
                               ├─ RPC pública get_published_articles (clave pública, solo publicados)
                               ├─ plantilla: dist/index.html del mismo build
                               └─ HTML: <title>, description, OG/Twitter, canonical*, JSON-LD BlogPosting,
                                        <main> con h1, fecha, autoría y cuerpo, + estado inicial para React
```

| Caso | HTTP | Contenido |
|---|---|---|
| Artículo publicado | 200 | Documento completo. `Cache-Control: s-maxage=300, stale-while-revalidate=86400` |
| Inexistente o no publicado | 404 | SPA con `noindex`; React muestra su vista "Artículo inexistente" |
| Supabase caído, con timeout, 5xx o 429 | 503 + `Retry-After: 30` | SPA con `noindex` y `no-store`; React reintenta en el navegador |
| Faltan variables o la RPC rechaza la consulta | 500 | Igual que el 503, sin `Retry-After` |
| `/articulos/:slug/` (barra final) | 308 → `/articulos/:slug` | Redirección de `vercel.json`, antes del filesystem y de la función |

Los artículos nuevos aparecen sin rebuild. Con la caché de la CDN, en un plazo máximo de unos 5 minutos.

## Decisiones técnicas

1. **Acceso al HTML base.** `vercel build` corre primero `vite build` y después empaqueta las funciones. `includeFiles` (la opción que proponía el diagnóstico) **no** incluye `dist/`: se resuelve sobre los archivos previos al build. La solución es leer la plantilla con una ruta literal, `readFile(new URL('../dist/index.html', import.meta.url))`. El trazado de Vercel (nft) la detecta y copia en la función el `index.html` del mismo build. Lo verifiqué con `vercel build` (CLI 65.5.0) sobre este proyecto: la plantilla empaquetada es idéntica al `index.html` estático.
2. **Montaje de React sin hidratación.** El sitio usa `createRoot`, que reemplaza el contenido de `#root` en el primer commit, así que no hay errores de hidratación. Para que no se vea "Cargando" ni un salto de contenido, el HTML incluye `<script id="ssr-article" type="application/json">`. `useCmsArticles(slug)` lo usa como estado inicial y no repite la consulta. El primer render de React ya es el artículo, con un solo `h1`. El listado no cambia.
3. **Metadatos sin duplicar.** Las etiquetas del servidor llevan `data-ssr-seo="<ruta>"`. `Seo.jsx` las conserva mientras la URL no cambie y las retira al navegar a otra página; `usePrivateDocument` hace lo mismo en la landing. El cliente emite el mismo JSON-LD `BlogPosting` (lógica compartida en `articleShared.js`).
4. **Un único criterio de presentación.** `api/_lib/articleHtml.js` reproduce `RichNode`/`renderMarks`. El test compara su salida con `renderToStaticMarkup(<ArticleBody>)` y exige que sea idéntica. `safeHref`/`safeImage` y la resolución de imágenes del bucket pasaron a módulos sin dependencias de navegador que comparten React y la función.
5. **Escape.** El texto y los atributos usan el mismo escape que React. El JSON dentro de `<script>` escapa `<`, `>`, `&`, U+2028 y U+2029. Los enlaces e imágenes del contenido pasan por `safeHref`/`safeImage` (se descartan `javascript:`, `data:`, etc.).
6. **Datos y claves.** La consulta usa la misma RPC y la misma clave pública que el navegador. `assertPublicKey` rechaza una clave secreta. Solo se acepta la fila cuyo `slug` coincide exactamente y que tiene `published_at` válido.
7. **Sin salto visual.** El `<main>` del servidor va dentro de la misma estructura que `Layout`: `.claudia-root.institutional`, donde se definen las variables, los anchos y las tipografías, y `main#contenido`. Lleva además un `<header class="institutional-header">` vacío con su `.header-row`. El CSS existente le da la altura de la navbar en cada breakpoint (83 px en desktop, 73 px en mobile), así que no se fija ningún valor a mano ni se duplica la navbar o el footer. Antes de este cambio, el contenido del servidor se mostraba sin centrar, con otra tipografía y 85 px más arriba.
8. **Textos fijos de la vista** ("Volver a artículos", colección, firma): en el HTML del servidor se usan los de respaldo de `content.json`. Si Claudia los edita en el CMS, React los reemplaza al montar.

## Indexación (sin cambios de política)

| Variable | Efecto |
|---|---|
| `VITE_SITE_URL` | Habilita canonical y `og:url`, solo con `https` y un dominio que no sea `localhost`, una IP ni `*.vercel.app`. Hoy no está configurada, así que no hay canonical |
| `VITE_SEO_ALLOW_INDEXING=true` | Necesaria para indexar, pero no suficiente (en la Etapa 2A reemplazó a `SEO_ALLOW_INDEXING`, para que la lean también el build y el navegador) |

La función solo emite `index, follow` si se cumplen las cuatro condiciones: `VERCEL_ENV=production` (si el hosting lo informa), `VITE_SEO_ALLOW_INDEXING=true`, `VITE_SITE_URL` válido y la petición llega por **ese mismo host**. En cualquier otro caso emite `noindex, nofollow, noarchive` en el `<meta>` y en `X-Robots-Tag`. No se tocaron `robots.txt` (`Disallow: /`) ni el `noindex` del cliente.

## Archivos

- Nuevos:
  - `api/articulo.js`
  - `api/_lib/articleSource.js`
  - `api/_lib/articleHtml.js`
  - `api/_lib/articlePage.js`
  - `src/integration/eze-cms/articleShared.js`
  - `src/utils/safeUrl.js`
  - `scripts/test-article-ssr.mjs`
- Modificados:
  - `vercel.json`: rewrite antes del fallback y 308 para la barra final.
  - `Seo.jsx`
  - `useCmsArticles.js`
  - `usePrivateDocument.js`
  - `content.js`: reexporta `safeHref`, `safeImage` y `formatDate`.
  - `cmsRuntime.ts`: `articleMediaUrl` delega en el módulo compartido.
  - `package.json`: `npm test` incluye el nuevo test.

## Validación (2026-10-28)

### Realizada en local

**Build de Vercel.** `vercel build` (CLI 65.5.0) sobre el proyecto con el preset Vite, usando una vinculación local temporal que luego se eliminó:
- la función `api/articulo.func` incluye `dist/index.html`, idéntico al estático del mismo build, además de `content.json` y los módulos compartidos;
- en la configuración de rutas compilada, `^/articulos(?:/([^/]+?))/$` devuelve 308 hacia `/articulos/$1` y va antes del filesystem. `/articulos`, `/articulos/` y `/personas/` no se ven afectadas;
- el rewrite `/articulos/:slug` va antes del fallback de la SPA.

**HTTP sin JavaScript (curl).** Sobre la función empaquetada por `vercel build`, con datos reales de Supabase (lectura pública):

| Caso | Resultado |
|---|---|
| Artículo existente | 200, 1 `h1`, `<title>` real, cuerpo completo, JSON-LD, `noindex` |
| Slug truncado de 75 caracteres | 200 |
| Caracteres especiales (`¿`, `ñ`, tildes) | 200, correctos |
| Artículo inexistente | 404 con `noindex` y `s-maxage=60` |
| Slug con `<script>` | 404, sin inyección |
| Supabase con conexión rechazada | 503 con `Retry-After: 30`, `no-store` y la SPA intacta (simulado con una URL local inalcanzable) |
| Supabase sin respuesta | 503 a los 6 s (timeout), con las mismas cabeceras (simulado con un socket TCP que nunca responde) |

**Visual.** Chrome headless por DevTools Protocol, en desktop 1440×900 y mobile 393×852:

| | Sin JS (HTML del servidor) | Con React | Diferencia |
|---|---|---|---|
| Desktop: posición del `h1` / margen izquierdo / header | 219 / 240 / 83 px | 219 / 240 / 83 px | 0 |
| Mobile: posición del `h1` / margen izquierdo / header | 195 / 22 / 73 px | 195 / 22 / 73 px | 0 |
| CLS con red lenta (desktop / mobile) | 0,019 / 0,009 | 0,019 / 0,009 | El mismo valor con y sin JS: lo causa la carga de las tipografías web, no React. Como referencia, `/personas` (sin SSR) da 0,026 |

- Revisados en capturas: navbar, encabezado, imagen destacada, cuerpo, autoría, enlace a LinkedIn, "Continuá leyendo", "Volver a Artículos" y footer. Sin desborde horizontal.
- Navegación interna: carga directa, clic en un relacionado, atrás y volver al listado. En cada paso hay 1 `h1`, 1 `robots`, 1 `description` y JSON-LD solo en artículos. Las etiquetas `data-ssr-seo` se retiran al navegar, no aparece el estado "Cargando" y no hay errores de consola.

### Pendiente: requiere un deployment Preview en Vercel

La CLI de Vercel no tiene sesión iniciada en esta máquina y el despliegue no se hizo. Hay dos formas de hacerlo, y las dos requieren una acción manual:

1. `vercel login` y luego `vercel` (deploy Preview) desde el proyecto.
2. Push de una rama a GitHub, que dispara el Preview automático de la integración.

Sobre el Preview hay que repetir con `curl` (si el Preview tiene Deployment Protection, `curl` necesita el bypass):
- 200 en un artículo existente, también con caracteres especiales;
- 404 en uno inexistente;
- 308 en la URL con barra final;
- `X-Robots-Tag: noindex`;
- que `x-vercel-cache` pase a `HIT` en la segunda petición;
- que la función lea `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (un artículo que responde 200 lo confirma; un 500 indicaría que faltan);
- que un artículo nuevo aparezca sin redeploy.

## Limitaciones conocidas

- `/api/articulo?slug=…` también responde directamente. Mientras no se indexe, no tiene efecto. En la Etapa 2 conviene bloquear `/api/` en `robots.txt`.
- Durante el `s-maxage` (5 min) y la ventana de `stale-while-revalidate`, un artículo despublicado puede seguir sirviéndose desde la caché.
- Antes de que cargue el JS, la navbar es una franja vacía de su altura real y el footer no existe. No desplazan el artículo.
- La descripción se recorta del cuerpo a 160 caracteres, porque ningún artículo tiene `excerpt`.
- En la navbar mobile, el nombre se ve truncado ("Claudia Sánchez Uren…") por el `max-width: 210px` existente. No lo introdujo esta etapa y no se modificó.
