# Etapa 3B · Informe de la sincronización estructural (Claudia ↔ Eze CMS)

Sincronización ejecutada por el owner desde el panel de Eze CMS («Sincronizar manifiesto» → «Importar JSON» → «Confirmar»). La vista previa del panel coincidía con lo esperado: 2 páginas nuevas · 8 existentes; 14 secciones nuevas · 41 existentes; 2 cambios de nombre; 0 cambios de ruta.

En la verificación posterior **solo se hicieron lecturas**:
- consultas RPC públicas con la clave anon;
- peticiones GET y Chrome sin interfaz sobre la web publicada.

No se modificó Supabase, Eze CMS ni Vercel, no se ejecutó la reversión y no hubo commits.

## Fuentes de la verificación

| | |
|---|---|
| Antes | Respaldo owner `../claudia-sanchez-cms-backups/2026-10-27T16-09-53Z_owner-sql/backup.json` (10 páginas, 52 secciones, 2 globales), confirmado sin cambios a las 16:21 |
| Después | Lectura pública `../claudia-sanchez-cms-backups/2026-10-28T00-43-03-048Z_publico/`: 74 consultas de sección, 2 de globales y artículos |
| Esperado | Respaldo previo + reglas de `sync_site_manifest` (migraciones 002, 005 y 007), aplicadas al manifiesto importado (SHA-256 `31e23112…f777`) |

La comparación es **exacta**: contenido completo de cada sección, con las claves ordenadas, y no solo conteos.

## Resultados

| # | Verificación | Resultado |
|---|---|---|
| 1 | Lectura del estado actual | ✅ Sin errores en las 74 consultas de sección y las 2 de globales |
| 2 | 2 páginas y 14 secciones nuevas | ✅ Ver el detalle debajo de la tabla |
| 3 | 55 campos nuevos | ✅ Ver el detalle debajo de la tabla |
| 4 | 56 valores distintos conservados | ✅ Ver el detalle debajo de la tabla |
| 5 | Testimonios | ✅ Cuatro colecciones en secciones distintas, cada una con sus propios ítems (ver tabla) |
| 6 | Páginas antiguas | ✅ Ver el detalle debajo de la tabla |
| 7 | Artículos y otros sitios | ✅ Ver el detalle debajo de la tabla |
| 8 | Nueva vista previa | ✅ 0 páginas, 0 secciones y 0 campos pendientes de crear; 56 valores distintos (etapa 4); 0 conflictos |
| 9 | Web pública | ✅ Ver el detalle debajo de la tabla |

**Detalle de los puntos:**

- **2 · Páginas y secciones nuevas:** `diseno-de-carrera` (`/diseno-de-carrera`) y `comunidad-y-experiencias` (`/comunidad-y-experiencias`) responden. Sus 14 secciones tienen un contenido **idéntico** al `initialContent` del manifiesto.
- **3 · Campos nuevos:** se crearon 52 en secciones y 3 en globales: `community`, `menuLabel` y `rightsText`.
  - Las 41 secciones existentes equivalen **exactamente** al respaldo previo más esos campos.
  - No se eliminó ninguna clave y no se modificó ningún valor.
- **4 · Valores conservados:** los 56 valores que diferían del local **siguen con su valor remoto anterior**.
- **6 · Páginas antiguas:**
  - `carrera` (`/disena-tu-futuro`): sus 9 secciones son **idénticas** al respaldo, incluida la colección antigua `testimonials` con sus 6 ítems.
  - `/ › navbar` y `/ › footer`: intactas.
  - `newsletter`: no tenía secciones en el respaldo y sigue sin devolver ninguna.
- **7 · Artículos y otros sitios:**
  - **Artículos:** los 18 publicados son idénticos, campo por campo, a la lectura previa.
  - **Otros sitios:** la RPC solo escribe en el `site_id` de Claudia; aborta si `site.key` no coincide con el slug y no tiene ninguna sentencia `delete`.
- **9 · Web pública:**
  - Las 8 rutas devuelven 200 y `/disena-tu-futuro` mantiene su redirección 308.
  - El bundle `index-XHxkDVWy.js` es **byte a byte igual** al de antes de la sincronización y tiene compilado `VITE_CMS_LOCAL_ONLY` como `true` (`oC(\`true\`,!1)`).
  - En Chrome hubo 0 consultas `get_public_section` y `get_public_site_global`; solo `get_published_articles`.
  - Los textos aprobados están presentes y ningún texto antiguo de Supabase es visible.

**Testimonios después de la sincronización:**

| Colección | Sección | Ítems |
|---|---|---|
| Inicio | `/ › testimonios` | `item-1` Lucía López Sarre, `item-2` Fabián Fuentes, `item-3` Pedro Fondevila (remotos, sin cambios) |
| Personas | `/personas › testimonios` | `item-1` Santiago Porrero, `item-2` Ovidio Uribe, `item-3` Alejandra García Ruiz (remotos, sin cambios) |
| Empresas | `/empresas › testimonios` | `item-1` Pedro Fondevila, `item-2` Ana Cristina del Ángel, `item-3` Ricardo Schmidt (remotos, sin cambios) |
| Diseño de Carrera | `/diseno-de-carrera › career-testimonials` | `aldo-barrios`, `jose-herrera`, `manuel-mirabent` (**nueva**) |
| Antigua `carrera` | `/disena-tu-futuro › testimonials` | 6 ítems, sin cambios (no forma parte del manifiesto) |

## Discrepancias y observaciones

- **Ninguna discrepancia** entre el estado esperado y el real.
- **Identificadores.** La RPC pública no expone los `id` de páginas y secciones, así que los de los 16 registros nuevos no se leyeron. No hacen falta para la etapa 4: el CMS los resuelve por clave y la reversión los borra por exclusión respecto del respaldo. Si querés registrarlos, esta consulta es de solo lectura:
  ```sql
  select p.key as pagina, p.id as pagina_id, p.position, s.key as seccion, s.id as seccion_id, s.position as pos_seccion
  from public.pages p left join public.sections s on s.page_id = p.id
  where p.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249' and p.key in ('diseno-de-carrera', 'comunidad-y-experiencias')
  order by p.position, s.position;
  ```
  Esperado: posiciones de página 11 y 12, y 10 + 4 secciones.
- **La sonda de texto en `/`** marcó «Comunidad y Experiencias» como no visible. Está en el DOM: lo provoca `text-transform: uppercase`, que cambia lo que devuelve `innerText`. No es un cambio en la web.
- **Etapa 4.** Siguen pendientes los 56 valores remotos antiguos ya listados en la vista previa. Entre ellos están:
  - el orden y los ítems de los testimonios de Empresas (aprobado: Ana Cristina, Pedro, Ricardo, con ids `ana-cristina`, `pedro-fondevila`, `ricardo-schmidt`);
  - los ítems antiguos de Inicio y Personas;
  - `contacto-directo.linkedin.label` y `formulario.pending`.

## Estado

**Etapa 3B completada.** La estructura del CMS ya coincide con el manifiesto, sin pérdida de datos, y la web publicada no cambió.

**Etapa 4: lista para comenzar.** Antes de empezar:
- tomar un respaldo owner nuevo (Q6 de [04-etapa3a-estructura-y-respaldo.sql](sql/04-etapa3a-estructura-y-respaldo.sql)), que será el punto de reversión de la etapa 4;
- mantener `VITE_CMS_LOCAL_ONLY=true` y no dar acceso de edición a Claudia hasta terminarla;
- recomendado: hacer el commit de las etapas 2, 3A y 3B.

El SQL de reversión de la 3B (`2026-10-27T16-09-53Z_owner-sql/restaurar.sql`) sigue siendo válido mientras no se edite el CMS. Después de la etapa 4 debe regenerarse desde el nuevo respaldo.
