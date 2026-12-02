# Etapa 3A · Respaldo y preparación de la sincronización (Claudia ↔ Eze CMS)

**No se escribió nada en Supabase.** No se sincronizó, no se ejecutó SQL y no hubo commits, push ni cambios en Vercel. Las únicas operaciones remotas fueron lecturas públicas: RPC con la clave anon, y GET a la web publicada.

Detalle sección por sección: [claudia-cms-etapa3a-vista-previa.md](claudia-cms-etapa3a-vista-previa.md), generado con `npm run cms:sync-preview`.

## 0. Garantía para la web publicada

La sincronización **no puede cambiar lo que ve Claudia**:

- La web publicada hace **0 consultas** `get_public_section` y `get_public_site_global`; solo `get_published_articles`. Se verificó hoy en `https://claudia-sanchez.vercel.app/` con Chrome.
- `sync_site_manifest` no toca la tabla `articles`, `sites` ni otros sitios. Exige `site.key = claudia-sanchez` y un usuario owner de ese sitio.
- Es una única función: si falla, no escribe nada.

Mientras Vercel mantenga `VITE_CMS_LOCAL_ONLY=true`, los cambios en Supabase quedan invisibles para los visitantes.

## 1. Estado del respaldo

| Respaldo | Estado |
|---|---|
| Público (RPC anon), hoy | ✅ `../claudia-sanchez-cms-backups/2026-10-27T15-45-09-363Z_publico/` (solo lectura). **No cambió ninguna sección** desde el diagnóstico |
| Anteriores | ✅ Se conservan sin cambios: el de fase 1, el público del 27/10 a las 14:11 y la copia del CMS |
| **Owner completo (punto de reversión)** | ⏳ **Pendiente: requiere que lo ejecutes vos.** Con la clave pública no se pueden leer `pages`, `sections` ni `site_globals` |

Para el respaldo owner, cualquiera de las dos opciones (sin `service_role` y sin guardar credenciales):

- **SQL Editor:** [docs/sql/04-etapa3a-estructura-y-respaldo.sql](sql/04-etapa3a-estructura-y-respaldo.sql). Q1 a Q5 son verificaciones; Q6 es el respaldo completo y hay que guardar la celda como `backup.json`; Q7 es la huella de control.
- **Terminal:** definir `CMS_OWNER_EMAIL` y `CMS_OWNER_PASSWORD` solo en la sesión y ejecutar `npm run cms:backup -- --owner`. Usa la clave pública con el login del owner, igual que el CMS.

El respaldo incluye páginas, secciones (contenido, colecciones con `_id` y orden, `field_schema`, `settings`, posición, visibilidad y `sync_status`), globales (con metadatos `_eze`) y módulos, solo del sitio `1875d747-…`. No incluye artículos.

## 2. Cambios esperados en Supabase

Resultado de emular las reglas de las migraciones 002, 005 y 007 sobre el respaldo de hoy:

| | Cantidad |
|---|---|
| Páginas nuevas | **2**: `diseno-de-carrera` (`/diseno-de-carrera`) y `comunidad-y-experiencias` |
| Páginas existentes actualizadas (`name`/`route`/`slug`) | 8 (`inicio`, `personas`, `empresas`, `contacto`, `gracias`, `articulos`, `articulo`, `404`) |
| Secciones nuevas | **14**: las 10 de la landing y las 4 de Comunidad |
| Secciones existentes | 41: se reemplazan `name` y `field_schema`; en `content` solo se **agregan** rutas ausentes |
| Campos nuevos en secciones o globales existentes | **55** (se crean con el valor local aprobado) |
| Campos existentes iguales al local | 101 |
| Campos existentes con valor distinto | **56**: la sincronización **los conserva** (se corrigen en la etapa 4) |
| Valores eliminados | **0** |

**Verificaciones pedidas:**

- **`diseno-de-carrera`:** página nueva con 10 secciones y contenido idéntico al render local. La antigua (`carrera`, `/disena-tu-futuro`) no está en el manifiesto y **no se toca**.
- **`comunidad-y-experiencias`:** página nueva con `hero`, `experiencias` (ítems `lifeplacement` y `conscious-leadership`), `contacto` y `seo`.
- **Testimonios:**

  | Colección | Qué hace la sincronización |
  |---|---|
  | A · Inicio | Se conservan los 3 ítems remotos antiguos y se crean `eyebrow` y los 4 campos de cierre |
  | B · Personas | Se conservan los ítems remotos; se crea `eyebrow` |
  | C · Empresas | Se conservan `item-1..3` remotos (no `ana-cristina`/`pedro-fondevila`/`ricardo-schmidt`); se crea `eyebrow` |
  | D · Landing | `career-testimonials` se **crea** con Aldo, José y Manuel |

  La sección antigua `testimonials` de `carrera` no se toca. Los ítems existentes no reciben los campos de ítem nuevos (`sourceLabel`, `linkedinUrl`, `tag`, `note`, `lang`, `initials`): la sincronización nunca extiende arrays. Si faltan, React usa su valor por defecto.
- **Globales:** `institutional-navbar` + `community`; `institutional-footer` + `menuLabel`, `rightsText`. Los valores existentes tienen tipos válidos, así que la validación de globales no aborta.
- **Campos de la etapa 2:** se crean los 51 campos nuevos, salvo los que van dentro de páginas o secciones nuevas, que llegan con su sección completa.
- **Elementos obsoletos, que no se tocan:**
  - la página `carrera` y sus 9 secciones;
  - `/ › navbar` y `/ › footer`;
  - las claves fuera del esquema `/ › hero.paragraph2`, `/ › enfoque.paragraph3/4` y `/empresas › contacto.paragraph2`.

## 3. Conflictos detectados

**Ninguno con los datos públicos.** Se descartaron:
- rutas incompatibles;
- tipos remotos incompatibles con el manifiesto;
- valores globales inválidos;
- `_id` duplicados;
- y la colisión entre `carrera` y `diseno-de-carrera`.

**Pendiente de confirmar con Q1–Q5, porque la RPC pública no lo muestra:**

1. **Claves de las 8 páginas existentes.** Si alguna ruta del manifiesto ya pertenece a otra clave (por ejemplo, `/articulos` con la clave antigua `newsletter`), la sincronización **aborta completa** sin escribir. Se probó con un respaldo sintético: el script lo detecta y lo marca como conflicto.
2. **Secciones ocultas o retiradas** que la RPC pública no devuelve: la sincronización las encontraría por clave en lugar de crearlas.
3. **Restricciones únicas** de `slug` o `route`, y columnas de publicación de `pages`.
4. **Definición de `get_public_section`** (R13).
5. **Que tu usuario tenga rol `owner`** en `site_users`.

## 4. Riesgos

| Riesgo | Mitigación |
|---|---|
| El CMS mostrará los 56 valores antiguos al editar Inicio, Personas, Empresas, Contacto, etc. Lo que Claudia guarde no se verá en la web mientras siga `VITE_CMS_LOCAL_ONLY=true` | No dar acceso de edición a Claudia hasta terminar la etapa 4 |
| Hasta borrar la página antigua habrá dos páginas de Diseño de Carrera en el CMS | Paso 6 de la etapa 1 ([03-eliminar-disena-tu-futuro.sql](sql/03-eliminar-disena-tu-futuro.sql)), después de verificar la nueva |
| `field_schema` se reemplaza: los campos declarados antes y ausentes ahora dejan de verse en el editor (los datos quedan) | La vista previa con `--owner` los lista («dejan de mostrarse»). Revisarlos antes de confirmar |
| Se renombran páginas en el CMS (por ejemplo, el nombre actual de Inicio pasará a «Inicio») | Es esperado; aparece en «nameChanges» del panel |
| La etapa 2 no tiene commit: lo que se sincronice será el manifiesto local, aunque el código desplegado en Vercel es el de la etapa 1 | Recomendado: commit antes de sincronizar, para que el manifiesto sincronizado quede versionado. No afecta lo que ve el público |
| Sincronizar un manifiesto desactualizado | `npm test` incluye `--check`: si falla, no sincronizar |

## 5. Pasos para ejecutar la sincronización (con tu autorización)

1. **Verificar:** ejecutar Q1–Q5 de [04-etapa3a-estructura-y-respaldo.sql](sql/04-etapa3a-estructura-y-respaldo.sql) y compartirme los resultados. Q6 y Q7 se ejecutan en el paso 2.
2. **Respaldar:**
   - Ejecutar Q6 y guardar la celda en `../claudia-sanchez-cms-backups/<fecha>_owner-sql/backup.json`; anotar el resultado de Q7.
   - Generar la vista previa definitiva y la reversión:
     ```powershell
     npm run cms:sync-preview -- --owner ..\claudia-sanchez-cms-backups\<fecha>_owner-sql\backup.json --out ..\claudia-sanchez-cms-backups\<fecha>_owner-sql\vista-previa.md
     npm run cms:restore-sql -- ..\claudia-sanchez-cms-backups\<fecha>_owner-sql\backup.json > ..\claudia-sanchez-cms-backups\<fecha>_owner-sql\restaurar.sql
     ```
   - **Condición para seguir:** 0 conflictos, y la lista «dejan de mostrarse» revisada.
3. **Comprobar el código local:** `npm test` en verde. Opcionalmente, commit de las etapas 1 y 2.
4. **Producción:** confirmar en Vercel que sigue `VITE_CMS_LOCAL_ONLY=true` (no modificarla).
5. **Abrir Eze CMS** con el usuario owner → sitio Claudia Sánchez → «Sincronizar manifiesto» → «Importar JSON» → `src/integration/eze-cms/claudia-sanchez.manifest.json`.
6. **Revisar la vista previa del panel.** Debe mostrar:
   - páginas nuevas: Diseño de Carrera y Comunidad y Experiencias;
   - **cambios de ruta: ninguno**;
   - cambios de nombre: solo renombres de etiqueta;
   - secciones nuevas: 14.

   Si aparece cualquier otra cosa, **no confirmar**.
7. **«Confirmar sincronización».** Resultado esperado: `pages_created: 2`, `pages_updated: 8`, `sections_created: 14`, `sections_updated: 41`.
8. **Verificar después:**
   - `npm run cms:backup` y `npm run cms:sync-preview -- --public <nueva carpeta>`. Esperado: 0 páginas, secciones y campos nuevos, y los mismos 56 valores distintos.
   - Revisar `https://claudia-sanchez.vercel.app/`: debe seguir idéntica, con 0 consultas institucionales.

## 6. Reversión

- **Completa:** ejecutar `restaurar.sql` (generado en el paso 2) en el SQL Editor.
  - Borra solo las páginas, secciones y globales creados después del respaldo.
  - Devuelve `name`, `route` y `slug` de las páginas, `name`, `field_schema` y `content` de las secciones y `content` de los globales.
  - Está acotado al `site_id` de Claudia y **termina en `ROLLBACK`**: revisar los conteos, cambiar a `COMMIT` con autorización y comprobar que la huella `huella_secciones` coincida con Q7.
  - Descarta también las ediciones hechas en el CMS después del respaldo.
- **Parcial (alternativa):** si solo molestan las páginas nuevas, borrar `diseno-de-carrera` y `comunidad-y-experiencias` con sus secciones. Los campos agregados a secciones existentes no se ven en la web publicada, porque no se leen en modo local.
- **Los artículos y la web publicada no requieren reversión:** la sincronización no los toca.

## Archivos de esta etapa

- `scripts/cms-sync-preview.mjs` (nuevo): vista previa local; con `--public` o `--owner`.
- `scripts/cms-restore-sql.mjs` (nuevo): genera el SQL de reversión.
- `docs/sql/04-etapa3a-estructura-y-respaldo.sql` (nuevo): consultas de solo lectura.
- `docs/claudia-cms-etapa3a-vista-previa.md` (generado).
- `package.json`: atajos `cms:sync-preview` y `cms:restore-sql`.
