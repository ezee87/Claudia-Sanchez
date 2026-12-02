# Etapa 4B · Verificación posterior al ensayo y SQL definitivo (Claudia ↔ Eze CMS)

**No se escribió nada en Supabase.** No se ejecutó el SQL definitivo, no hubo restauraciones, no se modificó el respaldo ni hubo cambios en Eze CMS, Vercel o artículos, y no hubo commits.

Las únicas operaciones remotas fueron una lectura pública (`npm run cms:backup`, RPC con la clave anon). Todas las pruebas se hicieron en PostgreSQL 17.5 local (embebido).

## 1. Comparación posterior al ensayo

Lectura pública del `2026-10-28T01:23:27Z`, posterior al ensayo, comparada con `claudia-cms-backup-etapa4.json`. El SHA-256 del respaldo sigue siendo `7b577fae…`: no se modificó. La comparación es **semántica**, con las claves de los objetos ordenadas, para que no influya el formato de `jsonb`.

| Verificación | Resultado |
|---|---|
| Filas presentes | ✅ Las 66 secciones y los 2 globales responden: **68 de 68** |
| Contenido | ✅ **68 de 68 idénticas** al respaldo; en los globales, sin `_eze`, que la RPC pública no devuelve |
| Diferencias de formato | Ninguna: 0 filas con orden de claves distinto. Las tres lecturas son además **byte a byte iguales** a la de control, anterior al ensayo (`2026-10-28T00-59-24-049Z_publico`) |
| Páginas y rutas | ✅ Las 12 rutas responden con todas sus secciones. `/newsletter` sigue sin secciones, igual que en el respaldo |
| Testimonios (estado anterior a la reconciliación) | ✅ Ver la lista debajo de la tabla |
| Páginas heredadas | ✅ `carrera` (9 secciones) y `/ › navbar`, `/ › footer`: 11 de 11 idénticas |
| Artículos | ✅ Los 18 son idénticos a la lectura de control |
| Identificadores | La RPC pública no expone ids. El ensayo no puede haberlos cambiado (no hace `insert` ni `delete` y terminó en `ROLLBACK`), y el SQL definitivo los verifica uno por uno antes de escribir |

**Testimonios:**

| Colección | Ítems |
|---|---|
| Inicio | Lucía, Fabián, Pedro |
| Personas | Santiago, Ovidio, Alejandra |
| Empresas | `item-1` Pedro, `item-2` Ana Cristina, `item-3` Ricardo |
| Diseño de Carrera | Aldo, José, Manuel |
| `carrera` | 6 ítems |

**Discrepancias: ninguna.** El ensayo no dejó cambios permanentes.

## 2. SQL definitivo

**Ubicación:** `../claudia-sanchez-cms-backups/2026-10-28T01-09-55Z_owner-etapa4/definitivo/`

| Archivo | Termina en | SHA-256 | Uso |
|---|---|---|---|
| `ensayo-reforzado.sql` | `rollback;` (sin `commit`) | `9862066d…78a1` | Ensayo opcional de la versión reforzada |
| **`aplicar-DEFINITIVO-commit.sql`** | **`commit;`** | `fe89800f…6deb` | **Aplicación definitiva.** Solo con autorización |

**Ruta completa:** `C:\Users\micel\OneDrive\Desktop\Mis cosas\Trabajos Workana\claudia-sanchez-cms-backups\2026-10-28T01-09-55Z_owner-etapa4\definitivo\aplicar-DEFINITIVO-commit.sql`

**Cómo se generaron y en qué difieren:**
- Los dos archivos tienen **el mismo cuerpo**; solo cambian la cabecera y la última línea. La cabecera del definitivo dice «APLICACIÓN DEFINITIVA · TERMINA EN COMMIT · ESCRIBE EN SUPABASE».
- Se generaron con `npm run cms:content-plan -- --owner claudia-cms-backup-etapa4.json --out … --definitivo`.
- **El ensayo original no se tocó:** `aplicar.sql` mantiene `6e687a93…`, comprobado con `SHA256SUMS.txt`.
- **Mismo plan que el ensayo:** el generador volvió a producir un `aplicar.sql` byte a byte idéntico al ejecutado. Esa copia se borró para evitar confusiones.

**Lo que se conserva del ensayo validado:**
- **Alcance:** el sitio `1875d747-…` / `claudia-sanchez`; solo `content` de **29 secciones y 2 globales**.
- **Cambios:** los **56 valores** a reconciliar y la eliminación de las **4 claves antiguas**, en total 60 claves de primer nivel declaradas.
- **Testimonios:** las cuatro colecciones siguen siendo independientes, con contenido idéntico al del ensayo.
- **Comprobaciones:** las previas y posteriores, y los conteos exactos de 29 y 2.
- **Fuera del alcance:** `pages`, rutas, `field_schema`, `settings`, artículos, páginas heredadas y otros sitios.

### Mejoras de seguridad incorporadas

1. **Protección frente a cambios concurrentes durante la transacción**
   - **Bloqueo del sitio:** `pg_advisory_xact_lock` con la misma clave que usa `sync_site_manifest`, así que una sincronización del manifiesto no puede correr a la vez.
   - **Bloqueo de filas:** `SELECT … FOR UPDATE` sobre el sitio, sus 12 páginas, sus 66 secciones y sus 2 globales, **antes** de verificar. Nadie puede editar, borrar ni agregar filas del sitio hasta el final; el bloqueo de `sites` y `pages` impide también las altas que las referencian.
   - **Sin esperas indefinidas:** `lock_timeout = 10s` y `statement_timeout = 120s`. Si otra sesión retiene una fila, el script falla y no escribe.
   - **Escritura condicionada:** cada `update` exige `content = contenido del respaldo` en la misma sentencia.
2. **Verificación de estructura, no solo de contenido**
   - Antes y después se comparan las **12 páginas** (id, clave, ruta, slug, nombre y posición).
   - Para las **66 secciones** se compara página, clave, tipo, nombre, posición, visibilidad, `sync_status`, `field_schema` y `settings`.
   - Para los **2 globales**, `site_id` y clave.
   - Cualquier fila de más, de menos o distinta aborta.
3. **Cualquier discrepancia provoca un error y revierte**
   - Todas las comprobaciones son `raise exception` dentro de bloques `do`.
   - Una transacción abortada no se puede confirmar: el `commit;` final se convierte en `ROLLBACK`. Si el editor se detiene en el error, el `commit` ni siquiera se ejecuta.
4. **Comprobaciones exactas de las 31 filas y de los 56 valores**
   - **Antes de escribir:** el objetivo tiene exactamente 29 + 2 filas, todas dentro del alcance. Las claves declaradas suman 60. El objetivo solo difiere del respaldo en esas claves, y cada una cambia de verdad. `_eze` no se altera.
   - **Después de escribir:**
     - las 31 filas tienen el contenido objetivo;
     - cada clave declarada cambió;
     - las otras 37 filas siguen iguales;
     - la estructura y las páginas están intactas.
5. **Sin operaciones fuera del alcance aprobado**
   - **Control de alcance:** usa las filas escritas por esta transacción (`age(xmin) = 0`) en cada tabla.
   - **Exigencias:** exactamente las 29 secciones y los 2 globales del objetivo, y **0** filas escritas en `pages`, `sites` y `articles`.
   - **Otros sitios:** no comparten ninguna fila con el objetivo.
   - **Tablas temporales:** solo en `pg_temp`, y se eliminan al final.

## 3. Resultado de las pruebas locales

**Base de pruebas:** PostgreSQL **17.5 real**, embebido y local, con bases **UTF-8**.
- **Datos:** las 12 páginas, 66 secciones y 2 globales del respaldo real, más un sitio ajeno con una sección y un global de igual clave, y 18 + 1 artículos.
- **Triggers:** `sections_set_updated_at` y `set_site_globals_updated_at`.
- **Conexiones:** varias, para probar la concurrencia real.

**Resultado: 29 de 29 correctas.** Herramienta: `scratchpad/pg/run-definitive-test.mjs`.

| # | Prueba | Resultado |
|---|---|---|
| 1 | Ensayo reforzado (`ROLLBACK`) | Sin error y sin cambios, `updated_at` incluido |
| 2 | Definitivo (`COMMIT`) | Sin error; aviso «Verificación posterior correcta» |
| 3 | Contenido aplicado | 66 secciones y 2 globales iguales al estado objetivo |
| 4 | Valores | **56** valores aplicados, **4** claves quitadas y **235** campos sin cambios |
| 5 | Filas modificadas | **31** (29 + 2) |
| 6 | Resto de la base | Sin cambios fuera de `content` de esas 31 filas: sitios, páginas, estructura, artículos y otro sitio |
| 7 | Trigger | `updated_at` cambió solo en las 31 filas |
| 8 | Reejecución | Aborta sin escribir (31 filas difieren del respaldo) |
| 9 | `restaurar.sql` | Devuelve **exactamente** el respaldo |
| 10–18 | Estados inesperados: contenido editado fuera del plan y dentro del plan, `field_schema`, `settings`, visibilidad, ruta de página, sección extra, global eliminado, slug del sitio | Los 9 abortan sin escribir |
| 19–20 | Escritura inyectada en otro sitio y en artículos | Detectadas por el control de alcance; revierte todo |
| 21 | Otra sesión retiene una fila del sitio | Aborta por `lock_timeout` a los 10 s, sin escribir |
| 22–26 | Con el definitivo en curso | Ver la lista debajo de la tabla |
| 27 | Ediciones concurrentes | Ninguna se coló en el resultado final |
| 28–29 | Error simulado a mitad del definitivo | Nada confirmado, visto desde otra conexión; un `COMMIT` posterior equivale a `ROLLBACK` |

**Con el definitivo en curso (22–26):**
- otras sesiones no pueden editar una sección, dar de alta una sección ni editar un global: quedan bloqueadas;
- tampoco pueden tomar el bloqueo de sincronización del manifiesto;
- otro sitio no queda bloqueado;
- el definitivo termina bien.

Las pruebas de interfaz no se repitieron, porque el estado objetivo es idéntico byte a byte al del ensayo, que ya se validó con 20 capturas idénticas.

**Ajustes de la propia prueba, no del SQL:** la primera corrida tuvo 4 fallos de la prueba, que se corrigieron sin cambiar el SQL:
- comparación de `updated_at` contra el respaldo;
- sondas en paralelo con una pausa mayor;
- escape de `$$` en la inyección del error simulado;
- creación de bases UTF-8 en Windows.

## 4. Riesgos pendientes antes de ejecutarlo

| Riesgo | Mitigación |
|---|---|
| Ediciones en el CMS después del respaldo (01:09:55 UTC) | El definitivo aborta sin escribir. Recomendado: nadie edita el CMS hasta terminar; Claudia todavía no tiene acceso |
| Ejecutar solo una parte del script | Las sentencias dependen de las tablas temporales creadas en el mismo script, así que las partes sueltas fallan. Ejecutar siempre el archivo completo, una vez |
| Confundir los archivos | El definitivo tiene un nombre y una cabecera explícitos. Recomendado: ejecutar primero `ensayo-reforzado.sql`, que debe terminar sin errores, y recién después `aplicar-DEFINITIVO-commit.sql` |
| Tamaño (~156 KB, por la estructura embebida) | Más grande que el ensayo (94 KB, aceptado). Si el SQL Editor lo rechazara, no se aplica nada; se puede ejecutar desde `psql` con la cadena de conexión del proyecto |
| Bloqueo breve | Mientras dura la transacción (segundos), las altas de páginas y secciones, las ediciones del sitio de Claudia y las altas de artículos de ese sitio esperan. Otros sitios no se ven afectados |
| Diferencias entre la base local de prueba y Supabase (RLS, roles, otros triggers) | El SQL Editor corre como `postgres`. Q2 confirmó que solo hay triggers de `updated_at`. El ensayo real ya pasó con el mismo plan, y el ensayo reforzado lo puede confirmar |
| Después de aplicar | Validar con lecturas públicas: el plan debe dar 0 cambios (291 iguales) y la vista previa estructural 0 valores distintos. La web publicada no cambia (`VITE_CMS_LOCAL_ONLY=true`). La reversión es `restaurar.sql` (`3796a18f…`), solo con autorización |

## Estado

**Listo para tu revisión.** El SQL definitivo está preparado, probado y documentado, y **no se ejecutó**.

Pasos propuestos, solo con tu autorización:
1. Ejecutar `ensayo-reforzado.sql` en el SQL Editor. Debe terminar sin errores.
2. Ejecutar `aplicar-DEFINITIVO-commit.sql`.
3. Yo verifico con lecturas públicas.

## Resultado de la aplicación definitiva (verificación de solo lectura)

`aplicar-DEFINITIVO-commit.sql` se ejecutó manualmente en Supabase. La segunda ejecución abortó con «Verificación previa: 31 filas difieren del respaldo», que es justamente la protección prevista para una reejecución sobre datos ya aplicados.

**Método de la verificación:**
- **Lecturas:** solo RPC públicas con la clave anon, sobre las 68 filas, los 2 globales y los artículos.
- **Comparación:** en memoria, con las claves de los objetos ordenadas.
- **Archivos:** no se guardaron respaldos ni planes nuevos.
- **Web publicada:** un GET.

| Comprobación | Resultado |
|---|---|
| Lectura | 68 de 68 filas devueltas, sin errores |
| **31 filas objetivo** (29 secciones + 2 globales) | ✅ **Idénticas** al estado objetivo del plan; en los globales sin `_eze`, que la RPC no expone |
| **56 valores** | ✅ 56 campos cambiaron y **todos** coinciden con el contenido local aprobado |
| Campos no tocados | 235 campos idénticos al respaldo |
| **4 claves antiguas** | ✅ Eliminadas: `/ › hero.paragraph2`, `/ › enfoque.paragraph3` y `paragraph4`, `/empresas › contacto.paragraph2` |
| **37 filas restantes** | ✅ Contenido idéntico al respaldo, incluidas las 11 secciones heredadas (`carrera`, `/ › navbar`, `/ › footer`) |
| `settings` de las 66 secciones | ✅ Sin cambios |
| Páginas y rutas | ✅ Las 12 rutas responden con todas sus secciones. `/newsletter` sigue sin secciones, igual que en el respaldo |
| Testimonios | ✅ Ver la tabla siguiente |
| **Artículos** | ✅ Los 18 siguen presentes y en el mismo orden. Los 90 campos comparables con la lectura previa (`id`, `slug`, `title`, `published_at`, `updated_at`) son idénticos. El `updated_at` más reciente es del 2026-10-27 10:29 UTC, anterior a toda la Etapa 4 |
| Web publicada | ✅ Mismo bundle `index-XHxkDVWy.js`; las rutas responden 200 |

**Testimonios:**

| Colección | Ítems |
|---|---|
| Inicio | Aldo, Dulce, Eduardo |
| Personas | Manuel, Ovidio (`item-2`), Eduardo |
| **Empresas** | **`item-2` Ana Cristina, `item-1` Pedro, `item-3` Ricardo** |
| Diseño de Carrera | Aldo, José, Manuel |
| `carrera` | 6 ítems, sin cambios |

**Diferencias detectadas: ninguna inesperada.**
- **Testimonios de Empresas:** el script los señaló como distintos del local. La única diferencia es el `_id`: se conservan los remotos (`item-2`, `item-1`, `item-3`) en lugar de los locales (`ana-cristina`, `pedro-fondevila`, `ricardo-schmidt`), por decisión del plan. Todos los demás campos de los 3 ítems son idénticos y React no depende de esos ids para renderizar.
- **Artículos:** la comparación completa marcó diferencias, pero solo de formato. La lectura previa guardaba únicamente 5 campos por artículo; comparados esos 5, no hay cambios.

**Comprobaciones que no se pudieron hacer directamente** (la RPC pública no lo permite):
- **Ids y `field_schema`:** no se pueden leer, pero el SQL los verificó dentro de la transacción antes de confirmar.
- **Estructura de las secciones** (tipo, nombre, posición, visibilidad): igual que el punto anterior.
- **Artículos no publicados** y datos de **otros sitios:** sin acceso. El SQL comprobó con `age(xmin)` que no escribió en `articles`, `pages`, `sites` ni en filas fuera del objetivo.
- **`updated_at` de las 31 filas:** no visible.

Si se quiere confirmarlo por SQL, alcanza con una consulta de solo lectura como Q3 de `05-etapa4-respaldo.sql` (12 / 66 / 2).

**Etapa 4B: finalizada con éxito.** La aplicación definitiva quedó confirmada y el contenido de Supabase coincide con la versión local aprobada. La web publicada sigue con `VITE_CMS_LOCAL_ONLY=true` y no cambió. El punto de reversión sigue siendo `restaurar.sql` (`3796a18f…`), generado desde el respaldo de la Etapa 4.

## Anexo · Ensayo con diagnóstico visible

**Problema.** El SQL Editor de Supabase solo muestra el resultado de la última sentencia que devuelve filas. En `ensayo-reforzado.sql` esa sentencia es `select pg_advisory_xact_lock(...)` del paso 0, porque las validaciones son bloques `do`, que no devuelven filas. Por eso se veía una sola fila vacía.

**Archivo nuevo:** `definitivo/ensayo-reforzado-diagnostico.sql`, con SHA-256 `6f41f9e0…19a5`.

**Única modificación funcional.** Es un `select` nuevo (paso 7) que va después de la verificación posterior y antes de la limpieza de las tablas temporales y del `rollback;` final. Devuelve una sola fila:

| `estado` | `secciones_objetivo` | `globales_objetivo` | `filas_objetivo` | `claves_verificadas` | `reversion` |
|---|---|---|---|---|---|
| `ENSAYO_VALIDADO` | 29 | 2 | 31 | 60 | `ROLLBACK_PENDIENTE` |

- Los números se **recalculan** sobre el estado real; no están escritos a mano.
- **Solo aparece si todo lo anterior terminó bien.** Ante cualquier error, Postgres aborta la transacción y no ejecuta más sentencias.
- Además, su cláusula `WHERE` vuelve a exigir las condiciones clave: objetivo aplicado, resto intacto, alcance por `age(xmin)` y 12 páginas. Si alguna falla, devuelve 0 filas.

**Diferencias con el original** (`diff`):
- la cabecera indica «DIAGNÓSTICO», en una línea más;
- se agrega el bloque del paso 7.

Todo lo demás es idéntico: bloqueos, comparaciones, verificaciones, `begin;` inicial, `rollback;` final y ningún `commit`. `ensayo-reforzado.sql` y `aplicar-DEFINITIVO-commit.sql` no se modificaron; sus hashes siguen registrados en `SHA256SUMS.txt`.

**Pruebas en PostgreSQL 17 local: 8 de 8 correctas.**

| Prueba | Resultado |
|---|---|
| Ejecución normal | Sin error. La última fila visible es la de diagnóstico, con 29 / 2 / 31 / 60 / `ROLLBACK_PENDIENTE` |
| Escrituras | Ninguna, `updated_at` incluido |
| Sesión | Sin tablas temporales remanentes; se puede repetir en la misma sesión con el mismo resultado |
| Contenido cambiado desde el respaldo | Error y ninguna fila `ENSAYO_VALIDADO` |
| Fallo simulado en una validación anterior | Error y ninguna fila `ENSAYO_VALIDADO` |
| Escritura fuera del alcance colada justo antes del diagnóstico | La propia consulta devuelve 0 filas |

**Lectura en Supabase:**

| Resultado | Significado |
|---|---|
| Una fila con `ENSAYO_VALIDADO` | Ensayo correcto, y nada quedó escrito |
| Un error | No se aplicó nada |
| Ninguna fila y ningún error | No dar por validado. Pasame el resultado |

## Cambios locales de este paso

- `scripts/cms-content-plan.mjs`: nueva opción `--definitivo`. El constructor del ensayo original no cambió y sigue reproduciendo `aplicar.sql` byte a byte.
- Este informe.
