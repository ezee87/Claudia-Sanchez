# Etapa 2 · Editabilidad completa (Claudia Sánchez Urencio ↔ Eze CMS)

Continúa [claudia-cms-reconciliation.md](claudia-cms-reconciliation.md) (inventario §3.2) y [claudia-cms-etapa1-preparacion.md](claudia-cms-etapa1-preparacion.md).

**Trabajo solo local.** No hubo commits, push, despliegues, escrituras en Supabase, SQL ni sincronización. Vercel sigue con `VITE_CMS_LOCAL_ONLY=true` y la web publicada no cambió.

---

## 1. Cobertura

| | Elementos |
|---|---|
| Hardcodeados en el inventario (§3.2) | **72** |
| Conectados en la etapa 1 (`career-testimonials` H65–H72, SEO de la landing H60–H61) | 10 |
| Conectados en esta etapa (H01–H57, H59, H62–H64) | **61** |
| Se mantienen en código | **1**: H58, el sufijo « \| Claudia Sánchez Urencio» y el JSON-LD de `Seo`, que son técnicos (decisión del informe) |
| Pendientes | **0** |

De los 61:

- **5 reutilizan campos que ya existían:** H19 `listado.readLabel`, H22 `listado.empty`, H46 `formulario.pending`, H50 `contacto-directo.linkedin` y H55 `contenido.unavailable`.
- **7 son campos de ítem nuevos** en colecciones existentes: `sourceLabel` y `linkedinUrl` (Personas y Empresas), `tag`, `initials`, `note` y `lang`.
- **El resto son 51 campos nuevos de sección o global** (H04, H07 y H08 se separan en dos campos cada uno; H48 y H49 forman un único campo link).

**Fuera del alcance, como indica el informe:** las cadenas de accesibilidad (`aria-label`, `sr-only`), la decoración y la estructura (números de tarjeta, flechas ↗ →, íconos), y las palabras clave que el código usa para *analizar* textos (por ejemplo, el prefijo «Qué trabaja:» dentro de las descripciones de Comunidad). El título visible de esos bloques sí es editable.

### Correspondencia (componente → ruta › sección → campo)

| ID | Componente | Ruta › sección | Campo (tipo) |
|---|---|---|---|
| H01–H02 | `Layout` | GLOBAL `institutional-footer` | `menuLabel`, `rightsText` (string) |
| H03–H11 | `HomePage › Trajectory` | `/ › sobre-mi` | `experienceHeading`, `metricValue`, `metricSuffix`, `metricLabelMobile`, `metricLabel` (`\n` = salto de línea), `primaryLogo`/`secondaryLogo` (image), `primaryLogoAlt`/`secondaryLogoAlt`, `roleLine`, `regionLine`, `regionLineDesktop` (`\n`) |
| H12–H15 | `HomePage › Services` | `/ › servicios` | `eyebrow`, `cardLinkLabel`, `closingTitle`, `closingText` |
| H16 | `HomePage › Approach` | `/ › enfoque` | `eyebrow` |
| H17, H18 | `HomePage › SectionTitle` | `/ › testimonios`, `/ › articulos` | `eyebrow` |
| H19–H25 | `articles › ArticleCards/ArticleCard` | `/articulos › listado` | `readLabel`, `loading`, `error`, `empty`, `countTemplate` (`{n}` y `{total}`), `moreLabel`, `lessLabel` |
| H26–H27 | `TestimonialCard` (Personas, Empresas) | `… › testimonios.items[]` | `sourceLabel`, `linkedinUrl` (solo URLs HTTPS de linkedin.com) |
| H28–H34 | `PersonasPage` | `/personas › servicios`, `enfoque`, `testimonios`, `contacto` | `programLabel`, `eyebrow`, `step1Title`–`step3Title`, `eyebrow`, `eyebrow` |
| H35–H37 | `EmpresasPage › Services` | `/empresas › servicios` | `items[].tag`, `includedHeading` |
| H38–H41 | `EmpresasPage › Testimonials` | `/empresas › testimonios` | `eyebrow`, `items[].initials`, `items[].note`, `items[].lang` |
| H42–H44 | `ComunidadPage` | `/comunidad-y-experiencias › experiencias` | `eyebrow`, `modalitiesHeading`, `topicsHeading` |
| H45 | `ContactoPage` | `/contacto › intro` | `eyebrow` |
| H46 | `ContactForm` | `/contacto › formulario` | `pending` |
| H47–H50 | `ContactForm` | `/contacto › contacto-directo` | `emailChannelLabel`, `whatsapp` (link), `linkedin` (link; ahora se muestra su `label`) |
| H51–H57 | `articles › ArticleDetail` | `/articulos/:slug › encabezado`, `contenido`, `pie-articulo` | `backLabel`; `loading`, `error`, `missingTitle`, `unavailable`; `sourceLabel`, `relatedTitle` |
| H59, H62, H63 | `ClaudiaSite`, `SiteHeader` | `/diseno-de-carrera › site-header` | `skipLabel`, `menuEyebrow`, `menuHomeLabel` |
| H64 | `Hero`, `About` | `/diseno-de-carrera › hero` | `portraitAlt` (compartido por el hero y Sobre mí, igual que `portrait`) |

**Valores de fallback.** Cada campo nuevo tiene como valor local exactamente el literal que se renderizaba. Hay tres campos que ya existían pero no se usaban, y cuyo valor guardado no era el visible: `listado.empty`, `formulario.pending` y `contenido.unavailable`. En esos tres, el valor local pasó a ser el texto que la web muestra (H22, H46 y H55, como indicaba el informe).

## 2. Archivos

**No hay archivos nuevos de código.** Se reutilizaron `useSection`/`useCmsSection`, `useGlobal`/`useCmsGlobal`, `Field`/`CmsEditable`, `GlobalField`, `Collection` y el generador.

| Tipo | Archivos |
|---|---|
| Contenido | `src/data/institutional/content.json`, `careerContent.js`, `businessTestimonials.js`, `src/data/claudia/landingCms.js` |
| Componentes | `HomePage`, `PersonasPage`, `EmpresasPage`, `ComunidadPage`, `ContactoPage`, `Layout`, `ContactForm`, `articles`, `TestimonialCard` (ahora exporta `linkedInUrl`, antes privado de `HomePage`), `ClaudiaSite`, `SiteHeader`, `Hero`, `About` |
| Manifiesto | `scripts/editorial-manifest.mjs` (tipo `image` para `*Logo`, campos del pie global y etiquetas de la landing), `claudia-sanchez.manifest.json` y `docs/CMS-COVERAGE.md` regenerados |
| Pruebas | `scripts/validate-editorial.mjs`: se agregó la verificación de editables institucionales (no se modificó ninguna aserción existente) |

**Sin cambios:** CSS, `cmsMode.ts`, hooks de lectura, `useCmsArticles`, Eze CMS y Panthera.

**Técnica sin cambios de DOM:** `Field` clona el propio elemento (no agrega wrappers) y fuera del preview autorizado devuelve el hijo intacto. Donde el texto estaba directamente dentro de un `div`, `ArticleStatus` reenvía los handlers en lugar de crear un nodo nuevo.

Además, el contador del paginador se arma con los mismos nodos de texto que antes. Una sola cadena cambiaba el kerning en 25 píxeles (se detectó en la comparación visual y se corrigió).

## 3. Testimonios — cuatro colecciones independientes

| Bloque | Ubicación | Orden y `_id` | Estado |
|---|---|---|---|
| A · Inicio | `/ › testimonios.items` | `item-1` Aldo · `item-2` Dulce · `item-3` Eduardo | Ya editable; ahora también el eyebrow |
| B · Personas | `/personas › testimonios.items` | `item-1` Manuel · `item-2` Ovidio · `item-3` Eduardo | + `sourceLabel`, `linkedinUrl` por ítem; eyebrow |
| C · Empresas | `/empresas › testimonios.items` | `ana-cristina` · `pedro-fondevila` · `ricardo-schmidt` | + `note` (Ana), `lang` (es/en/es), `initials` (RS), `sourceLabel`, `linkedinUrl`; eyebrow |
| D · Diseño de Carrera | `/diseno-de-carrera › career-testimonials.items` | `aldo-barrios` · `jose-herrera` · `manuel-mirabent` | Conectada en la etapa 1. **No** se usa `testimonials` (obsoleta) |

No hay colección global y los `_id` no se repiten dentro de cada colección. En Empresas, si el contenido remoto todavía no trae `initials`, `note`, `lang` o `tag`, se aplica la regla anterior por autor o `_id` (R5). Así, Supabase con datos antiguos no rompe el render.

## 4. Manifiesto

- **Campos nuevos (51):**
  - `/ › sobre-mi` (12), `/ › servicios` (4), `/ › enfoque`, `testimonios` y `articulos` (1 cada uno);
  - `/personas` (7), `/empresas` (2), `/contacto` (3), `/comunidad-y-experiencias` (3);
  - `/articulos › listado` (5), `/articulos/:slug` (6);
  - landing `hero` (1) y `site-header` (3);
  - global `institutional-footer` (2).
- **Secciones nuevas:** ninguna (las de la landing se crearon en la etapa 1).
- **Colecciones modificadas (campos de ítem nuevos):** `/personas › testimonios.items`, `/empresas › servicios.items` y `/empresas › testimonios.items`.
- **Nada se quitó.** El diff contra la etapa 1 es solo aditivo y no hay `impact`, `testimonials`, `disena-tu-futuro`, `#life`, hrefs sin WhatsApp ni testimonios ficticios (el generador lo rechazaría).
- **Validación:** el validador real de Eze CMS (`validateSiteManifest`) acepta el manifiesto, y `--check` confirma que el generador es reproducible.

## 5. Pruebas

| Prueba | Resultado |
|---|---|
| `npm test` | OK: paridad de 210 campos institucionales y 10 secciones de la landing, **178 editables** (60 de la landing y 118 institucionales) que existen en el manifiesto, validador del CMS y pruebas previas |
| TypeScript | OK |
| Build de producción | OK, en modo local y en modo CMS |
| Paridad SSR | 10 rutas con HTML idéntico byte a byte |
| Paridad editorial y visual (build con `VITE_CMS_LOCAL_ONLY=true` frente al build anterior, Chrome) | `<body>` idéntico en 23 capturas: 10 rutas × desktop 1440 px y mobile 390 px, menú móvil de la landing abierto, estado «envío no disponible» del formulario y paginador «Mostrar más». Capturas idénticas píxel a píxel, salvo Inicio en desktop: 21 px en una zona que también varía (28 px) entre dos cargas de la versión anterior, es decir, ruido del navegador |
| Modo local | 0 consultas `get_public_section` y `get_public_site_global`; los artículos se siguen leyendo de Supabase (listado con 6 portadas y detalle) |
| Integración con el CMS (simulada en local, sin escrituras) | Desde una ventana padre en un origen autorizado, 14 clics en campos nuevos envían el `EZE_CMS_SELECT_*` correcto (campo, global o ítem por `_id`). `EZE_CMS_UPDATE_SECTION` actualiza la página en vivo |

## 6. Riesgos antes de sincronizar Supabase

1. **Dos campos ahora leen valores antiguos de Supabase en modo CMS.** `contacto-directo.linkedin.label` mostraría «Claudia Sanchez Urencio» en lugar de «LinkedIn», y `formulario.pending` mostraría el mensaje anterior. En producción no se ve (modo local). Ya figuraban en la lista de valores a actualizar (§6.2 y §3.2) y deben corregirse en la etapa 4 **antes** de quitar `VITE_CMS_LOCAL_ONLY`. `listado.empty` y `contenido.unavailable` están en el mismo caso, pero solo aparecen sin artículos o con un slug inexistente.
2. **Campos que no se editan desde su propia página:**
   - Los textos de las tarjetas de artículos (`readLabel`) pertenecen a `/articulos › listado`: se editan desde la página Artículos, y los clics en las tarjetas de Inicio no abren el editor.
   - `/ › contacto.image` sigue siendo el fondo de Inicio, Personas y Comunidad (D3).
3. **Formato a conservar al editar:** `{n}` y `{total}` en `countTemplate`, y `\n` en `metricLabel` y `regionLineDesktop`. Conviene avisarlo en el CMS.
4. **Accesibilidad:** los `aria-label` de la trayectoria («Más de veinte años de experiencia corporativa») siguen en código. Si se edita la cifra, hay que revisarlos.
5. **Siguen vigentes:**
   - las lógicas de compatibilidad L01–L10;
   - la decisión D4 (`/ › enfoque.paragraph3/4`);
   - el bloqueante de la etapa 1: verificar la `pages.key` de `/disena-tu-futuro` antes de sincronizar.

## 7. Próxima etapa (3 · sincronización controlada de la estructura)

Requisitos antes de empezar, todos con autorización:

1. **Respaldo owner** (`npm run cms:backup -- --owner` o `docs/sql/01-…`) y verificación de las `pages.key` (en especial `/disena-tu-futuro`) y de la definición de `get_public_section`.
2. **Commit** de las etapas 1 y 2. Esta etapa todavía no tiene commit.
3. **Sincronizar** el manifiesto desde «Sincronizar manifiesto». En la vista previa debe aparecer:
   - las páginas nuevas Diseño de Carrera y Comunidad y Experiencias;
   - los 51 campos nuevos y los campos de ítem nuevos;
   - los renombres de página;
   - **ningún** `routeChange` ni campo quitado.
4. **Snapshot posterior** con `npm run cms:backup` y comparación. Sin la etapa 4, producción debe seguir con `VITE_CMS_LOCAL_ONLY=true`.
