# Etapa 4B · Ensayo de la reconciliación de contenido (Claudia ↔ Eze CMS)

**No se ejecutó nada en Supabase.** No hubo escrituras remotas, cambios en Eze CMS, Vercel, artículos ni textos, restauraciones ni commits.

El SQL de ensayo queda preparado para que lo revises y lo ejecutes manualmente. Termina obligatoriamente en `ROLLBACK` y **no contiene ningún `COMMIT`**.

Antecedentes:
- [claudia-cms-etapa4a-preparacion.md](claudia-cms-etapa4a-preparacion.md): criterios y procedimiento.
- [claudia-cms-etapa4a-inventario.md](claudia-cms-etapa4a-inventario.md): inventario campo por campo, ahora regenerado desde el respaldo owner.

## 1. Estado del respaldo

| | |
|---|---|
| Original | `claudia-cms-backup-etapa4.json` (raíz, 215 832 bytes; no se modificó; excluido de git) |
| Copia de trabajo | `../claudia-sanchez-cms-backups/2026-10-28T01-09-55Z_owner-etapa4/backup.json` (SHA-256 idéntico: `7b577fae…0d68`) |
| Leído en Supabase | `2026-10-28T01:09:55Z` |
| Formato | JSON válido, exportación de Q1: `[{ "backup": { … } }]` |

**Comprobaciones: 18 de 18 correctas.**

| Comprobación | Resultado |
|---|---|
| Sitio | `1875d747-…` / `claudia-sanchez` |
| Conteos de páginas, secciones y globales | **12 / 66 / 2**, igual a Q3; más 1 módulo (`articles`) |
| Identificadores | UUID válidos y sin repetir |
| Pertenencia al sitio | Todas las páginas, globales y módulos son del sitio |
| Relaciones | Toda sección pertenece a una página del sitio |
| Unicidad | Claves de página únicas; claves de sección únicas por página; rutas y slugs únicos |
| Continuidad con el respaldo previo a la 3B | Las 64 filas previas conservan su id. Las 16 nuevas son exactamente las 2 páginas y 14 secciones de la 3B |
| Rutas y slugs anteriores | Sin cambios |
| Secciones antiguas | `carrera` (9) y `/ › navbar`, `/ › footer`: idénticas al respaldo previo |
| Contenido | Las 66 secciones y los 2 globales coinciden con la lectura pública de control. Nadie editó el CMS desde la 3B |
| Metadatos `_eze` de los globales | Presentes: `name`, `fields`, `managed`, `version`, `published` |
| Estructura | Las 55 secciones del manifiesto existen y su `field_schema` coincide exactamente |
| Columnas para restaurar | Completas: `content`, `field_schema`, `name`, `settings` y `updated_at`; `name`, `route`, `slug` y `position` en páginas |
| Fecha de modificación | El `updated_at` más reciente (00:40:14) es anterior a la lectura |

**Triggers confirmados en Q2:** `sections_set_updated_at` y `set_site_globals_updated_at` (`set_updated_at()`). Solo actualizan `updated_at` y no reescriben `content`, así que son compatibles con el ensayo. Se emularon en la prueba local.

## 2. Inventario exacto de los cambios

El plan generado con el respaldo owner es **idéntico** al provisional de la Etapa 4A: el mismo inventario y el mismo estado objetivo en las 66 secciones y los 2 globales.

| | Cantidad |
|---|---|
| Campos del manifiesto comparados | 291 |
| Ya coinciden: **se conservan sin tocar** | **235** |
| Campos simples a actualizar | **48** |
| Colecciones a reconciliar | **8** |
| **Valores remotos desactualizados** | **56** |
| Claves antiguas fuera del esquema que se quitan | 4: `/ › hero.paragraph2`, `/ › enfoque.paragraph3` y `paragraph4`, `/empresas › contacto.paragraph2` |
| Filas afectadas | **31**: 29 secciones + 2 globales |

**Las 29 secciones y los 2 globales:**

- **Inicio:** `hero`, `sobre-mi`, `servicios`, `enfoque`, `testimonios`, `seo`.
- **Personas:** `situaciones`, `servicios`, `enfoque`, `testimonios`, `seo`.
- **Empresas:** `hero`, `desafios`, `servicios`, `testimonios`, `contacto`, `seo`.
- **Contacto:** `formulario`, `contacto-directo`, `seo`.
- **Gracias:** `neutral`, `confirmacion`, `seo`.
- **Artículos:** `listado`, `seo`.
- **Artículo:** `contenido`, `pie-articulo`, `seo`.
- **404:** `seo`.
- **Globales:** `institutional-navbar` (`brand`, `people`, `business`) e `institutional-footer` (`brand`).

**Sin cambios:**
- Diseño de Carrera y Comunidad y Experiencias;
- `/ › articulos` y `/ › contacto`;
- `/personas › hero` y `contacto`;
- `/empresas › experiencia` y `proceso`;
- `/contacto › intro`;
- `/gracias › proximos-pasos` y `volver`;
- `/articulos › intro`, `/articulos/:slug › encabezado`, `/404 › intro`;
- `carrera` y `newsletter`.

### Testimonios: cuatro colecciones independientes

| Colección | Antes | Después | Operaciones |
|---|---|---|---|
| **Empresas** | `item-1` Pedro · `item-2` Ana Cristina · `item-3` Ricardo | **`item-2` Ana Cristina · `item-1` Pedro · `item-3` Ricardo** | Mismas personas con sus `_id`; cambio de orden. Se actualizan los textos, las imágenes y `sourceLabel`/`linkedinUrl`, y se agregan `note`, `lang` e `initials` según cada caso |
| **Inicio** | Lucía López Sarre · Fabián Fuentes · Pedro Fondevila | Aldo Barrios · Dulce Cano · Eduardo Díaz Cortazar (`item-1..3`) | 3 bajas y 3 altas. Pedro no se mueve desde Empresas |
| **Personas** | Santiago Porrero · Ovidio Uribe · Alejandra García Ruiz | Manuel Mirabent · **Ovidio Uribe** (`item-2`, conservado) · Eduardo Díaz Cortazar | 2 bajas, 2 altas y 1 modificación |
| **Diseño de Carrera** | Aldo · José · Manuel | sin cambios | — |

**Otras colecciones:**

| Colección | Cambio |
|---|---|
| `/ › servicios` | Pasa a `personas`, `empresas` y `comunidad` |
| `/personas › situaciones` | Cambia `description` en los 4 ítems |
| `/personas › servicios` | Mismos ids, en el orden `item-3`, `item-2`, `item-1`, con los textos y enlaces de WhatsApp aprobados |
| `/empresas › desafios` | Pasa a `friccion` y `salida` |
| `/empresas › servicios` | Pasa a `equipos-culturas` y `executive-longevity` |

## 3. SQL de ensayo

**Ubicación:** `../claudia-sanchez-cms-backups/2026-10-28T01-09-55Z_owner-etapa4/aplicar.sql`

- Ruta completa: `C:\Users\micel\OneDrive\Desktop\Mis cosas\Trabajos Workana\claudia-sanchez-cms-backups\2026-10-28T01-09-55Z_owner-etapa4\aplicar.sql`.
- SHA-256: `6e687a93…66e1f`, registrado en `SHA256SUMS.txt`.
- Tamaño: 94 KB.

**Junto al SQL, en la misma carpeta:**

| Archivo | Contenido |
|---|---|
| `inventario.md` | Inventario de los cambios |
| `plan.json` | Plan aplicado a cada fila |
| `estado-objetivo/` | Contenido resultante |
| `restaurar.sql` | Reversión generada desde este respaldo, solo para una eventual autorización; **no ejecutar** |

**Estructura del `aplicar.sql`:** todo dentro de `begin; … rollback;`.

1. **Verificación del sitio:** `1875d747-…` con el slug `claudia-sanchez`. Si no coincide, error.
2. **Estado esperado:** el contenido del respaldo de **las 68 filas** del sitio (66 secciones y 2 globales), en una tabla temporal (`pg_temp`).
3. **Verificación previa de cambios concurrentes:**
   - si alguna fila del sitio difiere del respaldo, falta o sobra, aborta con «El contenido cambió desde el respaldo (N filas)»;
   - si la cantidad de páginas no es 12, también aborta.
4. **Contenido objetivo** de las 31 filas que cambian, en una tabla temporal. Cada fila lleva un comentario con los campos que cambian.
5. **Actualizaciones:**
   - `content` de 29 secciones y 2 globales, con `site_id` de Claudia en la condición;
   - aborta si no son exactamente 29 y 2;
   - no toca `pages`, rutas, `field_schema`, `settings`, `articles` ni otros sitios, y no usa `delete` ni `truncate`;
   - el único `drop` es el de las propias tablas temporales, en `pg_temp`.
6. **Verificaciones posteriores**, dentro de la transacción:
   - consulta con `objetivo_no_aplicado`, `otras_filas_modificadas` y `filas_objetivo`;
   - la misma condición exigida con error explícito («Validación final fallida»);
   - aviso «Validación final correcta: 29 secciones y 2 globales…».
7. **`rollback;`:** se descarta todo, también las tablas temporales.

### Pruebas locales realizadas con este mismo SQL y el respaldo real

**Postgres embebido (PGlite).** Se cargaron las 12 páginas, 66 secciones y 2 globales del respaldo, más un sitio ajeno, un artículo y los dos triggers `updated_at`. Resultado: **7 de 7 correctas**.

| Prueba | Resultado |
|---|---|
| El script tal cual, con `ROLLBACK` | No modifica nada; validación interna 0 / 0 / 31 |
| Simulación local de la confirmación, solo en la base embebida | Las 66 secciones quedan iguales al objetivo; `_eze` se conserva; el sitio ajeno, el artículo y las páginas quedan intactos |
| Reejecución sobre datos ya modificados | Aborta antes de escribir (31 filas distintas) |
| Edición concurrente en una sección que no está en el plan | Aborta antes de escribir (1 fila distinta) |
| `restaurar.sql` | Devuelve exactamente el estado del respaldo |

**Render en modo CMS** (build con `VITE_CMS_LOCAL_ONLY=false` y las RPC interceptadas con el estado objetivo): **idéntico al build aprobado en las 20 capturas**, 10 rutas en escritorio y móvil.

## 4. Cómo ejecutarlo manualmente y comprobar el resultado

1. Comprobá que nadie haya editado el CMS desde las 01:09 UTC. Si hubo ediciones, el script abortará solo, sin escribir.
2. Abrí Supabase → **SQL Editor** → **New query**.
3. Pegá el contenido **completo** de `aplicar.sql`. Opcionalmente, comprobá su SHA-256 con `Get-FileHash` y compará con `6e687a93…`.
4. Revisá que la primera sentencia sea `begin;` y la última `rollback;`. No hay ningún `commit`.
5. Pulsá **Run** una sola vez, con todo el script; no ejecutes partes sueltas.
6. **Resultados posibles:**

   | Resultado | Significado |
   |---|---|
   | **Sin errores** («Success» o «No rows returned»; el aviso «Validación final correcta…» puede verse en la pestaña de mensajes o no) | ✅ Ensayo correcto. Cualquier fallo de validación habría terminado en error, así que llegar al final significa que las 29 secciones y los 2 globales tomaron el contenido aprobado y que el resto del sitio quedó intacto. Después, todo se descartó |
   | Error «El contenido cambió desde el respaldo (N filas)» | Hubo ediciones después del respaldo. No se aplicó nada. Hay que tomar un respaldo nuevo y regenerar el plan |
   | Error «Se esperaban 29 secciones…» o «… 2 globales…» | Hay filas faltantes o con otro `site_id`. No se aplicó nada. Pasame el mensaje |
   | Error «Validación final fallida» | Algo, por ejemplo un trigger desconocido, alteró el contenido. No se aplicó nada. Pasame el mensaje |
   | Error «Sitio inesperado» | El id o el slug del sitio no coinciden. No se aplicó nada |
   | Cualquier otro error (sintaxis o permisos) | No se aplicó nada. Pasame el mensaje |

7. **Para confirmar que el ensayo no escribió nada:** contame el resultado y yo hago una lectura pública con `npm run cms:backup`, que debe ser idéntica byte a byte a la de control (`2026-10-28T00-59-24-049Z_publico`). También podés ejecutar Q3 de [05-etapa4-respaldo.sql](sql/05-etapa4-respaldo.sql): debe seguir dando 12 / 66 / 2.

> Si el SQL Editor envolviera el script en su propia transacción, el `begin;` interno solo genera un aviso y el `rollback;` final igualmente descarta todo.

## 5. Riesgos

| Riesgo | Mitigación |
|---|---|
| Ejecutar solo una parte del script, por ejemplo solo los `update` seleccionados | Las actualizaciones usan tablas temporales que se crean en el mismo script: ejecutadas sueltas fallan. Aun así, ejecutar siempre el script completo |
| Ediciones en el CMS entre el respaldo y el ensayo | Detección de cambios concurrentes en las 68 filas: aborta sin escribir |
| Triggers | Solo actualizan `updated_at`, y en el ensayo el `ROLLBACK` también lo revierte |
| Tamaño del script (94 KB) | Dentro de lo que admite el SQL Editor. Si lo rechazara, se puede dividir conservando las mismas protecciones |
| Bloqueos durante la ejecución | La transacción toca 31 filas y dura segundos. El CMS podría esperar un instante si alguien guarda en ese momento |
| Web publicada | No se ve afectada: no lee secciones ni globales (`VITE_CMS_LOCAL_ONLY=true`, bundle `index-XHxkDVWy.js`) |

## Estado

El **ensayo de la Etapa 4B está listo** para tu revisión y ejecución manual.

La aplicación definitiva queda **fuera de este paso**. Requiere tu autorización expresa y una versión del script con confirmación, que todavía no se generó.

## Cambios locales de este paso

- `scripts/cms-content-plan.mjs`: el SQL ya no menciona `COMMIT` (se quitó `on commit drop`). Limpia las tablas temporales de `pg_temp` al inicio para que una reejecución en la misma sesión llegue siempre al control de cambios concurrentes.
- `docs/claudia-cms-etapa4a-inventario.md`: regenerado en modo owner, con el mismo contenido que el provisional.
- Este informe.
