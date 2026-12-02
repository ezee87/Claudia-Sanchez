# Etapa 3A (cierre) · Verificación del respaldo owner y preparación de la Etapa 3B

**No se escribió nada en Supabase.** Todo el análisis se hizo en local sobre el respaldo exportado por el SQL Editor. Las migraciones de Eze CMS se leyeron sin modificarlas.

Vista previa sección por sección (modo owner): [claudia-cms-etapa3a-vista-previa.md](claudia-cms-etapa3a-vista-previa.md).

## 1. Respaldo verificado

| | |
|---|---|
| Archivo original | `claudia-cms-backup-2026-10-27.json` (raíz, 150 325 bytes). Agregado a `.gitignore` para que no se versione |
| Copia de trabajo | `../claudia-sanchez-cms-backups/2026-10-27T16-09-53Z_owner-sql/backup.json` (SHA-256 idéntico: `252f856c…fd633`) |
| Formato | JSON válido, exportación de Q6: `[{ "backup": { … } }]` |
| Leído en Supabase | `2026-10-27T16:09:53Z` |
| Sitio | `1875d747-0758-4c09-b5b3-935a6ace0249`, slug `claudia-sanchez` |

**Contenido:**

| Entidad | Registros | Verificación |
|---|---|---|
| `site` | 1 | id y slug correctos; incluye `preview_url` y `production_url` |
| `pages` | **10** | todas del sitio de Claudia; claves únicas |
| `sections` | **52** | todas pertenecen a una de las 10 páginas; sin ids duplicados; todas `visible` y `sync_status = active`; todas con `field_schema` |
| `site_globals` | **2** | `institutional-navbar` (`b50cb3c3-…`) e `institutional-footer` (`2cd2c69b-…`), con metadatos `_eze` |
| `site_modules` | 1 | `articles` habilitado |

**Páginas del respaldo:**

| Clave | Ruta | Posición | Id |
|---|---|---|---|
| inicio | / | 1 | `b127e739-…` |
| personas | /personas | 2 | `02b1d3af-…` |
| empresas | /empresas | 3 | `7ef47693-…` |
| newsletter | /newsletter | 4 | `da04f57b-…` |
| contacto | /contacto | 5 | `dc0455c5-…` |
| carrera | /disena-tu-futuro | 6 | `f34fbdd8-b7ee-4dbd-afc8-829feb235ff2` (confirmado) |
| gracias | /gracias | 7 | `ab4d3c5f-…` |
| articulos | /articulos | 8 | `f82b52a6-…` |
| articulo | /articulos/:slug | 9 | `6fce2bf9-…` |
| 404 | /404 | 10 | `00245422-…` |

**El respaldo está completo** para revertir todo lo que modifica `sync_site_manifest`: páginas, secciones y globales con sus ids, contenido, esquema, ajustes y posición. No faltan entidades. No incluye `site_users` ni artículos, pero la sincronización no modifica ninguno de los dos.

**Huella de control.** Se calculó localmente emulando Q7 (`huella-local.json`):
- conteos 10 / 52 / 2;
- `huella_secciones = 02742c736df0f8ecd3fc61403d8b3917`.

Los conteos son exactos. El hash reproduce el formato de texto de `jsonb`; si no coincide con el de Postgres, valen los conteos y el contenido del respaldo.

## 2. Hallazgos nuevos respecto de los informes anteriores

1. **Página `newsletter` (`/newsletter`).** La RPC pública no la mostraba. No está en el manifiesto y su ruta no coincide con ninguna del manifiesto, así que **no hay conflicto**: la sincronización no la toca. Queda como obsoleta, igual que `carrera`.
2. **Las claves reales coinciden con las del manifiesto** en las 8 páginas existentes. Ninguna ruta del manifiesto pertenece a otra clave, así que el riesgo de abortar por conflicto de ruta queda descartado.
3. **No hay secciones ocultas ni retiradas.** Las 52 son visibles y activas, y las 41 que comparte el manifiesto se encuentran por clave.
4. **Restricciones** (en las migraciones de Eze CMS): la única restricción única de `pages` es `(site_id, key)`.
   - Las páginas nuevas reciben las posiciones 11 y 12.
   - Ninguna ruta ni slug existente cambia, y los nuevos no colisionan con ninguno.
   - Las secciones nuevas solo se crean dentro de las 2 páginas nuevas.
5. **`sites` no se modifica.** El manifiesto declara `site.name = «Claudia Sánchez Urencio»` y en la base figura `«Claudia Sánchez»`, pero la RPC solo compara `site.key` con el slug: `claudia-sanchez` = `claudia-sanchez` ✅.
6. **Rol owner.** No figura en el respaldo. La RPC lo exige y, si falta, aborta **antes de escribir** («Only the site owner may synchronize manifests»). No es un riesgo: en el peor caso, la sincronización simplemente no ocurre.

## 3. Resultado de la vista previa (modo owner)

| | Cantidad |
|---|---|
| Páginas nuevas / existentes actualizadas | **2** / 8 |
| Secciones nuevas / existentes | **14** / 41 |
| Campos nuevos en secciones y globales existentes | **55** |
| Campos existentes iguales al local | 101 |
| Campos existentes distintos (**se conservan**, etapa 4) | 56 |
| Valores o registros eliminados | **0** |
| **Conflictos** | **0** |

Resultado esperado de la RPC: `pages_created: 2`, `pages_updated: 8`, `sections_created: 14`, `sections_updated: 41`.

**Cambios de nombre de página.** Son solo etiquetas en el CMS y no tocan rutas ni slugs:
- `personas`: «Para personas» → «Personas»
- `empresas`: «Para empresas» → «Empresas»

### Puntos pedidos

- **`diseno-de-carrera`:** **se crea** en `/diseno-de-carrera`, en la posición 11, con 10 secciones:
  - `hero`, `situations`, `career-testimonials`, `approach`, `life`, `about`, `closing`, `site-header`, `site-footer`, `seo`.
  - Todas llevan el contenido local aprobado.
  - No coincide en clave, slug ni ruta con `carrera` (`/disena-tu-futuro`), que queda intacta con sus 9 secciones.
- **`comunidad-y-experiencias`:** **se crea** en `/comunidad-y-experiencias`, en la posición 12, con `hero`, `experiencias`, `contacto` y `seo`.
- **Testimonios**, cuatro colecciones independientes; ninguna comparte sección con otra:

  | Colección | Sección | Estado | Efecto |
  |---|---|---|---|
  | Inicio | `/ › testimonios` | existe | Conserva sus 3 ítems remotos. Se crean `eyebrow` y los 4 campos de cierre |
  | Personas | `/personas › testimonios` | existe | Conserva sus 3 ítems remotos. Se crea `eyebrow` |
  | Empresas | `/empresas › testimonios` | existe | Conserva `item-1..3` remotos, no Ana Cristina, Pedro y Ricardo. Se crea `eyebrow` |
  | Diseño de Carrera | `/diseno-de-carrera › career-testimonials` | **nueva** | Se crea con Aldo, José y Manuel |

  La antigua `/disena-tu-futuro › testimonials` no se toca. Los ítems existentes no reciben los campos de ítem nuevos (`sourceLabel`, `linkedinUrl`, `note`, `lang`, `initials`, `tag`), porque la sincronización nunca extiende arrays; React usa su valor por defecto.
- **Campos de la etapa 2:** los 55 campos nuevos se **crean con el valor local** solo donde no existen:
  - Inicio: `sobre-mi` (12 campos), `servicios`, `enfoque.steps`, `testimonios`, `articulos`, `contacto`.
  - Personas: `servicios.programLabel`, `enfoque.step1–3Title`, `eyebrow`.
  - Empresas: `servicios.includedHeading`, `proceso`, `testimonios`.
  - Contacto: `intro`, `contacto-directo.emailChannelLabel/email/whatsapp`.
  - Artículos: `listado` (5 campos), `contenido` (3), `encabezado.backLabel`, `pie-articulo` (2).
  - Globales: `community`, `menuLabel`, `rightsText`.
- **Fuera del esquema** (se conservan los datos; solo dejan de verse en el editor):
  - `/ › hero.paragraph2`;
  - `/ › enfoque.paragraph3` y `paragraph4`;
  - `/empresas › contacto.paragraph2`.

  Ninguno lo usa la web actual.

## 4. Procedimiento de la Etapa 3B (con autorización)

La sincronización **no puede sobrescribir ni eliminar** contenido:
- `_eze_jsonb_set_missing` solo agrega rutas ausentes;
- las páginas y secciones se buscan por clave;
- no hay ninguna sentencia `delete`;
- todo ocurre en una única transacción.

1. **Comprobar el estado local:** ejecutar `npm test`, que debe quedar en verde e incluye la comprobación de que el manifiesto está actualizado. Se recomienda, aunque no es obligatorio, hacer antes el commit de las etapas 2 y 3A, para que el manifiesto sincronizado quede versionado.
2. **Comprobar que nada cambió desde el respaldo**, sin SQL:
   ```powershell
   npm run cms:backup
   npm run cms:sync-preview -- --public ..\claudia-sanchez-cms-backups\<carpeta nueva>_publico
   ```
   Debe dar los mismos números: 2 / 14 / 55 / 56 / 0 conflictos. Si cambian, alguien editó el CMS después del respaldo: hay que detenerse y tomar un respaldo nuevo.
3. **Producción:** confirmar en Vercel, solo leyendo, que sigue `VITE_CMS_LOCAL_ONLY=true`. Así, nada de lo sincronizado llega a los visitantes.
4. **Eze CMS:** iniciar sesión con el usuario **owner** → sitio Claudia Sánchez → «Sincronizar manifiesto» → «Importar JSON» → `src/integration/eze-cms/claudia-sanchez.manifest.json`.
5. **Revisar la vista previa del panel antes de confirmar.** Debe coincidir con esta tabla:

   | Ítem | Valor esperado |
   |---|---|
   | Páginas nuevas | `diseno-de-carrera` y `comunidad-y-experiencias` |
   | Cambios de ruta | **ninguno** |
   | Cambios de nombre | solo Personas y Empresas |
   | Secciones nuevas | 14 |

   Ante cualquier diferencia, **cancelar**.
6. **«Confirmar sincronización».** Resultado esperado: `{ pages_created: 2, pages_updated: 8, sections_created: 14, sections_updated: 41 }`. Si el panel muestra un error, la transacción no escribió nada.
7. **Verificar después:**
   - repetir el paso 2. Ahora debe dar 0 páginas, 0 secciones y 0 campos nuevos, y los mismos 56 valores distintos;
   - comprobar que `https://claudia-sanchez.vercel.app/` sigue idéntica y no hace consultas institucionales;
   - abrir en el CMS las dos páginas nuevas y la vista previa de Diseño de Carrera.

**Fuera de la Etapa 3B:**
- corregir los 56 valores (etapa 4);
- borrar `carrera` y `newsletter`;
- actualizar `preview_url`;
- cualquier cambio en Vercel.

## 5. Reversión

Archivo listo: `../claudia-sanchez-cms-backups/2026-10-27T16-09-53Z_owner-sql/restaurar.sql`, generado con `npm run cms:restore-sql`.

- **Borra** solo las páginas, secciones y globales cuyo id no está en el respaldo: las 2 páginas nuevas y sus 14 secciones.
- **Restaura** `name`, `route` y `slug` de las 10 páginas, `name`, `field_schema` y `content` de las 52 secciones, y `content` de los 2 globales.
- Comprueba primero que el sitio sea `claudia-sanchez`. Termina en **`ROLLBACK`**: se revisan los conteos, se pasa a `COMMIT` con autorización y se compara la consulta final con 10 / 52 / `02742c73…`.
- Descarta también cualquier edición hecha en el CMS después del respaldo. Los artículos y la web publicada no necesitan reversión.

## 6. Veredicto

**La Etapa 3B está lista para ejecutarse.** No hay conflictos, el respaldo está completo y la reversión está generada. Lo único que no se puede comprobar en local, el rol owner, falla de forma segura.

Recomendaciones previas, ninguna bloqueante:
- hacer el commit de las etapas 2 y 3A;
- no dar a Claudia acceso de edición hasta la etapa 4, porque el CMS mostrará los 56 valores antiguos.

## Cambios locales de este cierre

- `scripts/cms-sync-preview.mjs` y `scripts/cms-restore-sql.mjs` aceptan la exportación del SQL Editor (`[{ backup }]`).
- `.gitignore`: `claudia-cms-backup-*.json`.
- `docs/claudia-cms-etapa3a-vista-previa.md`: regenerado en modo owner.
- Este informe.
