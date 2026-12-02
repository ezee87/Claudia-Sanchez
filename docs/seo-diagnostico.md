# Diagnóstico técnico de SEO: artículos dinámicos

Fecha: 2026-10-28. Alcance: renderizado, artículos del CMS e infraestructura SEO. Este diagnóstico no implementa ni modifica nada.

Fuentes verificadas: código del repositorio (rama `main`, con cambios locales sin commitear), `dist/` local, respuestas HTTP de `https://claudia-sanchez.vercel.app` y la RPC pública `get_published_articles` (consultada con la clave pública, solo lectura).

---

## 1. Estado actual verificado

### 1.1 Renderizado e indexabilidad

| Punto | Estado |
|---|---|
| Tipo de app | SPA de React 19 + Vite 8, `createRoot` + `BrowserRouter` ([src/main.jsx](../src/main.jsx)). Solo CSR |
| SSR / prerender | **No existe.** No hay `renderToString`, `hydrateRoot`, `api/` ni plugin de prerender. El plugin [cms-snapshot-plugin.mjs](../scripts/cms-snapshot-plugin.mjs) empaqueta en el JS las **secciones y globales** del CMS, pero **no los artículos** y no genera HTML |
| HTML inicial (cualquier URL) | El mismo `index.html` para todas: `<title>` genérico de la landing, `<div id="root"></div>` vacío, sin `description`, sin canonical, sin OG. Confirmado en producción para `/`, `/articulos` y `/articulos/<slug>` |
| Título, contenido y metadatos del artículo | **No están en el HTML inicial.** Se obtienen en el navegador mediante una llamada a Supabase (`get_published_articles`) y [Seo.jsx](../src/components/institutional/Seo.jsx) los inserta en `<head>` con `useEffect` |
| Artículo inexistente | `GET /articulos/no-existe-xyz` → **HTTP 200** (rewrite `/(.*)` → `/index.html` en [vercel.json](../vercel.json)). La vista "no encontrado" se muestra solo después de ejecutar JS (soft 404). Lo mismo ocurre con cualquier ruta desconocida y con `/sitemap.xml` |

### 1.2 Sistema de artículos y CMS

- **Rutas:** `/articulos` → `ArticlesPage` ([Pages.jsx](../src/components/institutional/Pages.jsx)); `/articulos/:slug` → `ArticleDetail` ([articles.jsx](../src/components/institutional/articles.jsx)). `/newsletter` y `/newsletter/:slug` redirigen en el cliente (`<Navigate>`).
- **Datos:** hook [useCmsArticles.js](../src/integration/eze-cms/useCmsArticles.js) → `readCmsArticles` ([cmsRuntime.ts](../src/integration/eze-cms/cmsRuntime.ts)) → RPC `get_published_articles(p_site_slug, p_article_slug)` ([cmsClient.ts:99](../src/integration/eze-cms/cmsClient.ts#L99)).
- **Columnas devueltas por la RPC (verificado):** `id, site_id, title, slug, excerpt, cover_image, content (JSON TipTap), published_at, original_published_at, source_url, created_at, updated_at`. Las imágenes se resuelven en el bucket público `article-media`.
- **Campos SEO en el CMS:** **no existen** a nivel de artículo (ni `seo_title`, `meta_description`, `og_image`, `noindex`, `canonical`). Solo hay secciones `seo` (`title`, `description`) por página, y una genérica para `/articulos/:slug`.
- **Datos reales (18 artículos publicados):**
  - Ninguno tiene `excerpt`: la descripción se recorta del cuerpo (primeros 160 caracteres).
  - 8 slugs están **truncados a 75 caracteres a mitad de palabra** (p. ej. `...en-una-transicion-de-ca`).
  - Todos tienen `source_url` (contenido publicado antes en otra plataforma) y `original_published_at`.
- **Publicación de un artículo nuevo:** aparece **automáticamente sin build**, porque se lee en tiempo de ejecución desde Supabase. No hay Deploy Hook ni trigger.
- **Acceso directo a una URL dinámica:** Vercel sirve `index.html` (200), el JS lee el `:slug` y consulta la RPC.

### 1.3 Infraestructura SEO existente

| Elemento | Estado |
|---|---|
| `robots.txt` | Existe, con `Disallow: /` para todos. Bloquea el rastreo completo |
| `sitemap.xml` | No existe (producción devuelve `index.html` con 200) |
| Metadatos por página | Sí, en el cliente: `title` y `description` desde la sección `seo` de cada ruta; en el artículo, título + extracto o cuerpo |
| `robots` meta | `noindex, nofollow, noarchive` **fijo en el código** ([Seo.jsx](../src/components/institutional/Seo.jsx) y [usePrivateDocument.js](../src/utils/usePrivateDocument.js) en la landing), sin depender del entorno |
| Canonical / `og:url` | Solo si existe `VITE_SITE_URL`. No está en `.env.local` y no hay dominio confirmado, así que en la práctica **no se emite** |
| Open Graph / Twitter | `og:title`, `og:description`, `og:type`, `og:image` (portada) y `twitter:*`, solo en el cliente |
| JSON-LD | `Article` (headline, datePublished, author, image, mainEntityOfPage) solo en el cliente. Faltan `dateModified`, `description` y `publisher` |
| Control por entorno | No hay distinción entre producción y preview |
| Redirecciones | `vercel.json` local: 301 de `/disena-tu-futuro` y `/newsletter`. **No están desplegados**: en producción `/newsletter` responde 200. `/newsletter/:slug` solo redirige en el cliente |
| 404 | Solo visual (soft 404). No hay `404.html` ni estado 404 real |

---

## 2. Problemas detectados

1. **CSR puro:** el HTML que reciben los rastreadores y las redes sociales no contiene título, contenido ni metadatos del artículo. Los previews de LinkedIn, WhatsApp, etc. no ejecutan JS: hoy todos los artículos se comparten con el título genérico y sin imagen.
2. **Indexación bloqueada a propósito:** `robots.txt` con `Disallow: /` y `noindex` fijo. Es una decisión vigente ("aprobación editorial pendiente"), pero no hay un mecanismo para activar la indexación por entorno.
3. **Soft 404:** las URLs inexistentes devuelven 200.
4. **Sin sitemap:** el listado muestra 6 artículos y carga el resto con un botón, así que 12 de los 18 no tienen enlace en el DOM inicial del listado.
5. **Sin canonical** (falta el dominio). Esto es grave porque todos los artículos tienen `source_url`: sin un canonical propio, la copia original puede quedar como versión preferida.
6. **Slugs truncados** a mitad de palabra. Cambiarlos después de indexarlos obliga a crear redirecciones.
7. **Sin `excerpt`**: las descripciones son el comienzo del cuerpo, no un resumen.
8. **Redirecciones legacy solo en el cliente** o sin desplegar.

## 3. Riesgos de indexación

- **Alto:** si se habilita la indexación sin resolver el punto 1, Google renderiza el JS en una segunda pasada (con demora y sin garantía). Otros buscadores y los previews sociales solo ven la página genérica. Todos los artículos comparten el mismo `<title>` inicial, lo que favorece que se los trate como duplicados.
- **Alto:** contenido duplicado con `source_url` si no hay canonical absoluto en el HTML inicial.
- **Medio:** el estado de carga ("Cargando…" en un `<h1>`) puede quedar indexado si el render de Google termina antes de que responda Supabase.
- **Medio:** el soft 404 hace que se indexen URLs basura o slugs viejos.
- **Medio:** si `robots.txt`/`noindex` se habilitan en todos los entornos, también se indexarían los previews de Vercel.
- **Bajo:** si Supabase cae, la página del artículo queda en error y aun así responde 200.

---

## 4. Recomendación arquitectónica

### Opciones evaluadas

| Opción | Qué implica | Artículos nuevos | Invasividad | Veredicto |
|---|---|---|---|---|
| **A. Migrar a SSR** (Next.js o React Router en modo framework) | Reescribir el enrutado, el entry, la carga de datos y la integración con el CMS | Automático | Muy alta: toca casi todo, GSAP/motion y el modo de edición del CMS | Descartada |
| **B. Prerender estático (SSG) en el build** + Deploy Hook disparado desde Supabase | Generar `dist/articulos/<slug>/index.html` al compilar. Exige que todo el árbol de React se pueda renderizar en Node, o un HTML paralelo | Solo tras un rebuild (1–3 min), que depende de un trigger con `pg_net` y de un secreto en Supabase | Media | Viable, pero agrega una dependencia operativa y un retraso |
| **C. Función de Vercel que sirve el HTML de los artículos** | `/articulos/:slug` se reescribe a una función que lee el artículo de la RPC y devuelve el `index.html` del build con `<head>` completo y el cuerpo del artículo en HTML dentro de `#root`. La SPA arranca igual que hoy | **Automático, sin build** | Baja: la SPA, el CMS y el modo de edición no cambian | **Recomendada** |
| D. Servicio de prerender externo (Prerender.io, etc.) | Detecta bots y les sirve una captura | Automático (con caché) | Baja en código, pero suma un servicio pago y cloaking por user-agent | Descartada |

### Solución recomendada: C (función de Vercel para artículos y sitemap)

**Cómo funciona:**

1. `vercel.json`: `/articulos/:slug` se reescribe a `/api/articulo?slug=:slug` **antes** del catch-all.
2. `api/articulo.js` (función Node):
   - Llama a `get_published_articles` con la clave pública (la misma que ya usa el bundle).
   - **No existe →** responde `404` con `noindex` y el HTML de la SPA (la vista 404 sigue funcionando).
   - **Existe →** toma `dist/index.html` como plantilla e inyecta:
     - en `<head>`: `<title>`, `description`, canonical absoluto, OG/Twitter con portada y JSON-LD `Article` completo;
     - en `#root`: `<article>` con `h1`, fecha y cuerpo serializado a HTML.
   - Responde con `Cache-Control: s-maxage=300, stale-while-revalidate=86400`. La CDN de Vercel lo cachea y un artículo nuevo o editado se refleja en pocos minutos sin rebuild.
3. React usa `createRoot` (no `hydrateRoot`): al montar, **reemplaza** el contenido de `#root`. No hay errores de hidratación ni cambios en los componentes. `Seo.jsx` sigue actualizando el `<head>` durante la navegación interna.
4. `api/sitemap.js` + rewrite de `/sitemap.xml`: lista las rutas estáticas y todos los artículos publicados desde la RPC (`lastmod = updated_at`). Los artículos nuevos se vuelven descubribles solos.
5. **Control por entorno:** una única variable (p. ej. `SEO_INDEXABLE=true`, válida solo si `VERCEL_ENV === 'production'`) decide:
   - el contenido de `robots.txt` (servido por una función o generado en el build);
   - el `robots` meta de la función y de `Seo.jsx` (vía `import.meta.env`);
   - un `X-Robots-Tag: noindex` en preview.

   Mientras no haya aprobación editorial, el comportamiento sigue siendo el actual (`noindex`).
6. **404 reales para las demás rutas:** reemplazar el catch-all `/(.*)` por rewrites explícitos de las rutas conocidas y dejar que el resto caiga en un `404.html` estático (que puede cargar la misma SPA).
7. **Rutas estáticas** (`/`, `/personas`, `/empresas`, etc.): su `seo` ya está en el snapshot del build. Se puede ampliar `cms-snapshot-plugin.mjs` para que emita un HTML por ruta con su `<title>`, `description` y canonical. Es opcional y de prioridad menor que los artículos.

**Por qué esta opción:** cumple los seis requisitos sin migrar el proyecto. Las URLs ya son indexables, el contenido y los metadatos llegan en el HTML inicial, los artículos nuevos aparecen sin build, el CMS no cambia, todo corre en Vercel y no hace falta SQL, triggers ni secretos en Supabase.

**A verificar al implementar:**

- que el preset de Vite en Vercel despliegue `/api` junto al build estático;
- cómo incluir `dist/index.html` en la función;
- la prioridad entre filesystem y rewrites para el paso 7.

> **Actualización (Etapa 1, 2026-10-28):** `includeFiles` **no** sirve para `dist/`. Se resuelve sobre los archivos previos al build, así que la función se empaquetaba sin la plantilla (verificado con `vercel build`). La solución implementada lee la plantilla con una ruta literal: `readFile(new URL('../dist/index.html', import.meta.url))`. El trazado de archivos de Vercel (nft) se ejecuta después de `vite build` y copia en la función el `index.html` de ese mismo build. Ver [seo-etapa1-articulos.md](seo-etapa1-articulos.md).

---

## 5. Archivos que habría que modificar

**Nuevos**

- `api/articulo.js`: HTML del artículo con `<head>` completo, cuerpo y estado 404.
- `api/sitemap.js`: sitemap dinámico.
- `api/robots.js` (o generación en el build): `robots.txt` según el entorno.
- `src/integration/eze-cms/articleHtml.js`: serializador TipTap → HTML **sin React ni `import.meta.env`**. Reutiliza las reglas de `RichNode`/`renderMarks` y de `safeHref`/`safeImage`/`articleMediaUrl`, para que la función y el cliente no diverjan.
- `src/integration/eze-cms/articleSeo.js`: cálculo compartido de título, descripción, URL de imagen y JSON-LD, que hoy está dentro de `Seo.jsx`.
- `public/404.html` o equivalente generado en el build.

**Modificados**

- [vercel.json](../vercel.json): rewrites de `/articulos/:slug`, `/sitemap.xml` y `/robots.txt`; catch-all reemplazado por rutas explícitas; redirect de `/newsletter/:slug` → `/articulos/:slug` en el servidor. No hace falta `functions.includeFiles` (ver la actualización de la sección 4).
- [Seo.jsx](../src/components/institutional/Seo.jsx): `robots` según el entorno; usar `articleSeo.js`; completar el JSON-LD; no duplicar las etiquetas que ya vienen del servidor.
- [usePrivateDocument.js](../src/utils/usePrivateDocument.js) / [ClaudiaSite.jsx](../src/components/claudia/ClaudiaSite.jsx): misma regla de `robots` por entorno para la landing.
- [articles.jsx](../src/components/institutional/articles.jsx): `RichNode` delega en el serializador compartido o queda alineado con él mediante un test.
- [public/robots.txt](../public/robots.txt): se elimina si lo sirve la función.
- `scripts/test-editorial.mjs`: tests del serializador, de la función (artículo existente, inexistente → 404) y del sitemap.
- Variables en Vercel: `VITE_SITE_URL` / `SITE_URL` (dominio definitivo) y `SEO_INDEXABLE`.
- (Opcional) [cms-snapshot-plugin.mjs](../scripts/cms-snapshot-plugin.mjs): `<head>` prerenderizado de las rutas estáticas.

**Fuera de este repo (decisiones editoriales, no de código):** corregir los slugs truncados y completar los `excerpt` en Eze CMS **antes** de indexar. No hace falta agregar columnas SEO al CMS: `excerpt` cubre la descripción y `cover_image` la imagen OG.

## 6. Orden de implementación

1. **Decisiones previas:** dominio definitivo y criterio de indexación por entorno. Revisar los 8 slugs truncados y cargar los `excerpt` en el CMS.
2. **Serializador y módulo SEO compartidos** (`articleHtml.js`, `articleSeo.js`) con tests de paridad respecto de `ArticleBody`.
3. **Función `api/articulo.js`** + rewrite: verificar en un preview que `curl` de un slug real devuelve 200 con `<title>`, canonical, OG, JSON-LD y cuerpo, y que un slug inexistente devuelve 404.
4. **Control por entorno** (`robots` meta, `X-Robots-Tag`, `robots.txt`), todavía en `noindex`.
5. **`sitemap.xml` dinámico.**
6. **404 reales** (rewrites explícitos + `404.html`) y redirects legacy en el servidor.
7. **(Opcional)** `<head>` prerenderizado de las rutas estáticas desde el snapshot.
8. **Activación:** con la aprobación editorial, poner `SEO_INDEXABLE=true` en producción, desplegar, validar con Rich Results Test y la herramienta de inspección de URL, y enviar el sitemap a Search Console.
