# Etapa 5A · Activación local del modo CMS

**Resultado: modo CMS activo solo en desarrollo (`npm run dev`, puerto 5174).** Las páginas y los globales se leen de Supabase y el render es idéntico a la versión local aprobada. La web publicada no cambió.

No hubo cambios de código, commits, push, despliegues, escrituras en Supabase ni SQL. Vercel no se tocó.

## 1. Archivos modificados

| Archivo | Cambio |
|---|---|
| `.env.development.local` (nuevo, **ignorado por git** por la regla `*.local`) | `VITE_CMS_LOCAL_ONLY=false` |
| `docs/claudia-cms-etapa5a-activacion-local.md` | Este informe |

No se modificó código fuente. El mecanismo ya existía desde la Etapa 2: `src/integration/eze-cms/cmsMode.ts` interpreta `false` como «leer siempre Eze CMS, también en desarrollo».

## 2. Configuración local

- **`.env.local`** (sin cambios): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (clave pública anon) y `VITE_EZE_CMS_ORIGIN`.
- **`.env.development.local`** (nuevo): `VITE_CMS_LOCAL_ONLY=false`.
  - Vite carga este archivo **solo en modo development**: `vite build` no lo lee, y Vercel no lo recibe porque no se versiona.
  - Al crearlo, el servidor de desarrollo abierto en 5174 se reinició solo y compiló `"VITE_CMS_LOCAL_ONLY": "false"`.
- **Para volver a contenido local en desarrollo:** cambiar el valor a `true` o borrar el archivo.

No se usa `service_role` ni ningún secreto. Las únicas credenciales son las públicas que el sitio ya tenía.

## 3. Qué consume contenido del CMS

| Ámbito | Hook | Componentes |
|---|---|---|
| Páginas institucionales (`/`, `/personas`, `/empresas`, `/comunidad-y-experiencias`, `/contacto`, `/articulos`, `/articulos/:slug`, `/gracias`, 404) | `useSection` → `useCmsSection` (`src/components/institutional/Cms.jsx`) | Las páginas de `src/pages/*` y los componentes de `src/components/institutional/*` |
| Navegación y footer institucionales | `useGlobal` → `useCmsGlobal`, grupos `institutional-navbar` e `institutional-footer` | `Layout.jsx` y `articles.jsx` |
| Diseño de Carrera (`/diseno-de-carrera`) | `useClaudiaCmsSection` → `useCmsSection` con ruta `/diseno-de-carrera` | `Hero`, `About`, `Approach`, `LifeModel`, `Situations`, `CareerTestimonials`, `Testimonials`, `SiteHeader`, `SiteFooter`, `ClaudiaSite` (SEO) |
| Artículos | `useCmsArticles` (sin cambios, no depende del modo) | `articles.jsx` |

**Fallback.** `mergeCmsContent` deja que el valor remoto gane campo a campo. Un campo ausente, o de tipo incompatible, conserva el valor local. Si la RPC falla o devuelve 0 filas, se usa el fallback completo.

## 4. Evidencia de que las lecturas vienen de Supabase

Se usó Chrome headless contra el servidor del usuario (5174, modo CMS) y contra un servidor de referencia temporal (5175, forzado a `VITE_CMS_LOCAL_ONLY=true`, con caché de Vite separada). Ninguno de los dos se dejó instrumentado en el código.

1. **Peticiones reales observadas, sin interceptar:**
   - Cada ruta pidió todas sus secciones y globales a Supabase, y **todas devolvieron fila** (en desarrollo, React StrictMode duplica cada pedido).
   - Ejemplos: Inicio 18/18, Diseño de Carrera 26/26, Empresas 16/16.
   - El servidor de referencia solo pidió artículos: 0 secciones y 0 globales.
2. **Marca en la respuesta.** Se tomó la respuesta real de Supabase, se cambió un valor solo en el navegador y se comprobó que la página lo muestra. Funcionó en los cuatro casos:
   - `/` · `hero.title`
   - global `institutional-footer.line`
   - `/empresas` · primer testimonio
   - `/diseno-de-carrera` · `hero.title`

   Si se estuviera mostrando el fallback local en silencio, la marca no aparecería.
3. **Ruta de Diseño de Carrera.** Todas sus secciones se piden con `page_route: '/diseno-de-carrera'`. No hubo ninguna petición a la página heredada `/disena-tu-futuro` (`carrera`); esa URL solo redirige.

## 5. Validaciones

| # | Comprobación | Resultado |
|---|---|---|
| 1 | Páginas y secciones | 11 rutas (incluida la redirección `/disena-tu-futuro` → `/diseno-de-carrera` y la 404) en escritorio (1440 px) y móvil (390 px): **DOM y título idénticos a la referencia local en 22 de 22** |
| 2 | Navegación y footer | Los globales `institutional-navbar` e `institutional-footer` se leen en todas las páginas institucionales. La landing usa sus propias secciones `site-header` y `site-footer`. Sin diferencias |
| 3 | Textos, imágenes, botones y enlaces | Incluidos en la igualdad del DOM (atributos `src`, `alt` y `href` incluidos) |
| 4 | Testimonios | Inicio: Aldo, Dulce, Eduardo. Personas: Manuel, Ovidio, Eduardo. **Empresas: Ana Cristina, Pedro, Ricardo** (`item-2`, `item-1`, `item-3`). Diseño de Carrera: Aldo, José, Manuel. Cada colección viene de su propia sección y aparece en la página en ese orden |
| 5 | Artículos | Listado de 18. El detalle de un artículo pide su slug y el listado; las imágenes se sirven desde `storage/.../article-media` |
| 6 | Consola | **0 errores y 0 advertencias** en ambos servidores y viewports |
| 7 | Fallback | Ver §6 |
| 8 | Cambios visuales | Capturas idénticas píxel a píxel en 21 de 22. En Inicio (escritorio) referencia y CMS difieren en 31 px, pero dos cargas de la misma referencia local difieren en 99.663 px: es ruido del navegador, no diferencia de contenido |

**Seguridad de la activación**

| Comprobación | Resultado |
|---|---|
| Build con `VITE_CMS_LOCAL_ONLY=true` (lo que usa Vercel) | Compila `sC(\`true\`,!1)`: modo local, igual que el bundle publicado |
| Build sin la variable | Compila `sC(void 0,!1)`: confirma que `vite build` no lee `.env.development.local` |
| Web publicada | Sigue sirviendo `index-XHxkDVWy.js`, sin cambios. El hash local es distinto porque el árbol de trabajo tiene los cambios sin commit de las Etapas 2–4, no por esta etapa |
| Credenciales | Sin `service_role` en los builds ni en los `.env` |
| Escrituras | Todas las peticiones a Supabase fueron `POST /rest/v1/rpc/get_public_section`, `get_public_site_global` o `get_published_articles`, sus preflights `OPTIONS`, y `GET` de imágenes públicas. **0 escrituras** |
| `npm test` | Correcto |

## 6. Comportamiento del fallback

Se probó con respuestas simuladas en el navegador, en `/` y `/empresas`:

| Caso | Resultado |
|---|---|
| Error 500 en todas las secciones y globales | Página **igual a la referencia local**, 0 errores de JS. La consola solo muestra el aviso del navegador «Failed to load resource: 500» |
| Red caída (petición abortada) | Igual a la referencia local, 0 errores de JS |
| Sección `/::hero` y global `institutional-navbar` sin fila | Igual a la referencia local, consola limpia |
| Fila con el campo `hero.title` ausente | Igual a la referencia local: se completa con el fallback del campo |

## 7. Problemas detectados y pendientes para la Etapa 5B

No se detectaron problemas de contenido ni de presentación. A tener en cuenta antes de activar el modo CMS en producción:

1. **La protección de producción depende solo de la variable de Vercel.** Sin `VITE_CMS_LOCAL_ONLY`, un build de producción lee Eze CMS (comportamiento original de `cmsMode.ts`). Activar en 5B equivale a cambiar esa variable a `false` o quitarla, y redeplegar.
2. **Primer pintado con el fallback.** Los hooks muestran el contenido local mientras llega la respuesta. Hoy no se nota porque Supabase y local coinciden. Cuando Claudia edite, los visitantes podrían ver un instante el texto local anterior antes del nuevo. Conviene decidir en 5B si eso se acepta, si se oculta durante la carga o si se sincroniza periódicamente el fallback local.
3. **Cantidad de lecturas.** Cada página hace una RPC por sección, más dos de globales (por ejemplo, unas 11 en Inicio y 13 en Diseño de Carrera, sin la duplicación de StrictMode). Funciona bien. Si hiciera falta, una lectura agrupada sería una mejora futura, no un bloqueo.
4. **SEO.** El título y las metas también vienen del CMS, pero los buscadores que no ejecutan JS verán el HTML base. Esto no cambia respecto de hoy.
5. **Siguen pendientes de etapas anteriores:**
   - las páginas heredadas `carrera` y `newsletter` en Supabase: no se leen, y su borrado requiere autorización;
   - `preview_url`;
   - el acceso de edición de Claudia;
   - el commit de las Etapas 2–5A.

**Incidencia menor.** El primer arranque del servidor de referencia compartió la caché `node_modules/.vite` y reoptimizó dependencias. Se reinició enseguida con una caché propia en el scratchpad. El servidor del usuario siguió funcionando y fue validado después, sin errores.
