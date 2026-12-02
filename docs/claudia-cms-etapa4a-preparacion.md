# Etapa 4A · Preparación de la reconciliación de contenido (Claudia ↔ Eze CMS)

**No se escribió nada en Supabase.** No se ejecutó SQL, no hubo cambios en Vercel, Eze CMS, diseño, textos ni artículos, y no hubo commits.

- **Operaciones remotas:** solo lecturas públicas (RPC con la clave anon y GET a la web publicada).
- **Pruebas locales:** builds generados en el scratchpad, sin desplegar, y un Postgres embebido en memoria (PGlite).

Inventario campo por campo: [claudia-cms-etapa4a-inventario.md](claudia-cms-etapa4a-inventario.md), generado con `npm run cms:content-plan`.

## 1. Estado del respaldo

| Respaldo | Estado |
|---|---|
| **Owner posterior a la Etapa 3B (punto de reversión de la Etapa 4)** | ⏳ **Pendiente: requiere que ejecutes [docs/sql/05-etapa4-respaldo.sql](sql/05-etapa4-respaldo.sql)** |
| Owner del 27/10, 16:09 (anterior a la 3B) | **No se reutiliza.** No contiene las 2 páginas ni las 14 secciones creadas en la 3B |
| Público posterior a la 3B (`2026-10-28T00-43-03-048Z_publico`) | ✅ Base del inventario provisional |
| Público de control (`2026-10-28T00-59-24-049Z_publico`) | ✅ Idéntico byte a byte al anterior: nadie editó el CMS desde la 3B |

**Qué ejecutar:**
- **Q1, el respaldo:** guardar el JSON exportado en la raíz del proyecto como `claudia-cms-backup-etapa4.json`. Ya está cubierto por `.gitignore`.
- **Q2 y Q3:** pasarme los resultados.
  - Q2 lista los triggers de `sections` y `site_globals`. Se espera que no haya ninguno que reescriba `content`.
  - Q3 da los conteos. Se esperan 12 páginas, 66 secciones y 2 globales.

**Qué voy a verificar con el respaldo:**
- que el JSON sea válido;
- que el sitio sea `1875d747-…`;
- los conteos 12 / 66 / 2 y que ningún id esté repetido;
- que no haya filas de otro sitio;
- que el contenido sea igual a la lectura pública de control;
- que los globales incluyan `_eze`.

Después generaré el SQL definitivo de aplicación y de reversión.

## 2. Inventario de diferencias

La fuente de verdad es el `initialContent` del manifiesto, que `npm test` garantiza idéntico a los fallbacks de React. Se comparan los 291 campos del manifiesto, uno por uno.

| | Cantidad |
|---|---|
| Campos que ya coinciden: **no se tocan** | **235** |
| Campos simples a actualizar (texto, enlace, imagen) | **48** |
| Colecciones a reconciliar | **8** |
| **Total de valores a cambiar** (los 56 de la 3B) | **56** |
| Claves remotas fuera del esquema, no aprobadas, que se quitan | **4** |
| Filas afectadas | **31** (29 secciones + 2 globales) |
| Campos a crear | 0 (la 3B ya los creó) |

**Diferencias adicionales a los 56.** El renderizado en modo CMS encontró una que el inventario por campos no podía ver:
- `/ › enfoque.paragraph3` y `paragraph4`, claves antiguas fuera del esquema, **se muestran** en la web, porque `HomePage` imprime `paragraph1` a `paragraph4` si existen.
- `/ › hero.paragraph2` altera la lógica de la descripción del hero.
- `/empresas › contacto.paragraph2` no se usa.

Se propone quitar las cuatro: no forman parte del contenido aprobado, no son editables en el CMS y quedan en el respaldo.

**Tipos de cambio en los 48 campos simples:**
- **Solo acentos (`Sanchez` → `Sánchez`), 13 campos:** `/ › hero.eyebrow` y `hero.alt`, `sobre-mi.paragraph1`, las 2 firmas, 6 títulos SEO y los globales `navbar.brand` y `footer.brand`. Otros títulos SEO cambian también de texto.
- **Textos de la versión anterior:**
  - Inicio: hero, servicios, enfoque, SEO.
  - Empresas: hero, desafíos, servicios, testimonios, contacto, SEO.
  - Personas: `enfoque.paragraph4`.
  - Contacto: `formulario.pending`, `contacto-directo`, SEO.
  - Gracias: `neutral`.
  - Artículos: `listado.empty`.
  - Artículo: `contenido.unavailable`.
- **Enlaces:**
  - `/empresas › hero.cta` y `contacto.cta`.
  - `/contacto › contacto-directo.linkedin`: la etiqueta pasa a «LinkedIn».
  - `/gracias › neutral.cta`: `/disena-tu-futuro` pasa a `/diseno-de-carrera`.
  - Globales `navbar.people` y `navbar.business`: «Personas» y «Empresas».
- **Imagen:** `/ › hero.image`, de `claudia-hero.png` a `claudia-bg-hero.png`.

La tabla completa (página, sección, campo, valor actual, valor aprobado y acción) está en el [inventario](claudia-cms-etapa4a-inventario.md).

## 3. Cambios por colección

Regla aplicada: los ítems y el orden quedan como en la versión local. El `_id` remoto **se conserva** cuando es el mismo elemento: mismo `_id`, o la misma persona en el caso de los testimonios. Los ítems remotos que no están aprobados se dan de baja. Cada colección se trata por separado; ningún ítem pasa de una página a otra.

### Testimonios (cuatro colecciones independientes)

| Colección | Actual en Supabase | Final | Operaciones |
|---|---|---|---|
| **Empresas** `/empresas › testimonios` | `item-1` Pedro, `item-2` Ana Cristina, `item-3` Ricardo | **`item-2` Ana Cristina, `item-1` Pedro, `item-3` Ricardo** | Ver el detalle de Empresas |
| **Inicio** `/ › testimonios` | `item-1` Lucía López Sarre, `item-2` Fabián Fuentes, `item-3` Pedro Fondevila | `item-1` Aldo Barrios, `item-2` Dulce Cano, `item-3` Eduardo Díaz Cortazar | Ver el detalle de Inicio |
| **Personas** `/personas › testimonios` | `item-1` Santiago Porrero, `item-2` Ovidio Uribe, `item-3` Alejandra García Ruiz | `item-1` Manuel Mirabent, `item-2` Ovidio Uribe, `item-3` Eduardo Díaz Cortazar | Ver el detalle de Personas |
| **Diseño de Carrera** `/diseno-de-carrera › career-testimonials` | Aldo, José, Manuel | sin cambios | Ya coincide (creada en la 3B) |

- **Empresas.** Las tres personas son las mismas, así que se conservan sus `_id`.
  - **Cambio de orden:** Ana Cristina pasa de la posición 2 a la 1, y Pedro de la 1 a la 2.
  - **Ana Cristina:** cambian `role`, `quote`, `image` y `alt`, y se agregan `note`, `lang`, `sourceLabel` y `linkedinUrl`.
  - **Pedro:** cambian `quote`, `image`, `alt` y `lang`, y se agregan `sourceLabel` y `linkedinUrl`.
  - **Ricardo:** cambia `role` y se agregan `initials`, `lang`, `sourceLabel` y `linkedinUrl`.
- **Inicio.** Ninguna persona coincide: hay 3 bajas y 3 altas. Las altas reutilizan los `_id` `item-1..3`, porque son los ids locales aprobados. Pedro Fondevila **no** se mueve desde Empresas: se da de baja solo en Inicio.
- **Personas.** Ovidio se conserva (`item-2`) y cambian `image`, `alt`, `sourceLabel` y `linkedinUrl`. Santiago y Alejandra se dan de baja; Manuel (`item-1`) y Eduardo (`item-3`) se dan de alta.

La colección antigua `/disena-tu-futuro › testimonials` (6 ítems) **no se toca**.

### Otras colecciones

| Colección | Cambio |
|---|---|
| `/ › servicios.items` | Bajas: `item-1` y `item-2`. Altas: `personas`, `empresas` y `comunidad` |
| `/personas › situaciones.items` | Mismos 4 `_id`; cambia `description` en los 4 |
| `/personas › servicios.items` | Mismos 3 `_id`, que cambian de orden de `item-1, item-2, item-3` a **`item-3, item-2, item-1`**. Cambian `title`, `description`, `subtitle`, `label` y `href` (los enlaces de WhatsApp) |
| `/empresas › desafios.items` | Bajas: `item-1` a `item-4`. Altas: `friccion` y `salida` |
| `/empresas › servicios.items` | Bajas: `item-1` a `item-3`. Altas: `equipos-culturas` y `executive-longevity` |

**Coherencia de ids con React:**
- En `/personas › servicios`, `item-3` sigue siendo el programa; React lo marca por ese id.
- En Inicio, `comunidad` conserva su id local.
- Empresas no depende del `_id` en el render: solo lo usa como clave.

## 4. Procedimiento de aplicación (Etapa 4B)

**Herramienta:** `scripts/cms-content-plan.mjs`. Con el respaldo owner genera:

| Salida | Contenido |
|---|---|
| `inventario.md` | Tabla completa de cambios |
| `plan.json` | El plan aplicado a cada fila |
| `estado-objetivo/` | Lo que devolverá Supabase después de aplicar |
| `aplicar.sql` | El SQL de aplicación |

**Garantías del `aplicar.sql`:**
- **Alcance:** comprueba que el sitio sea `1875d747-…` con el slug `claudia-sanchez`. Cada `update` lleva `site_id` en la condición.
- **Qué modifica:** solo la columna `content` de 29 secciones y 2 globales; en los globales, `_eze` se conserva. No toca `pages`, rutas, `field_schema`, `settings`, `articles` ni otros sitios. No usa `delete`, `drop` ni `truncate`.
- **Campos que ya coinciden:** el contenido objetivo se construye desde el remoto, cambiando solo las rutas que difieren.
- **Cambios concurrentes:** carga el contenido del respaldo de **las 68 filas del sitio** y se detiene si alguna difiere o si cambió la cantidad de filas o páginas.
- **Cantidad exacta:** aborta si no actualiza exactamente 29 secciones y 2 globales.
- **Validación dentro de la transacción:** el objetivo debe estar aplicado y el resto del sitio, intacto; si no, error explícito.
- **Cierre:** termina en **`ROLLBACK`**, así que el ensayo no escribe.

**Ensayo hecho** sobre un respaldo sintético en Postgres embebido, con otro sitio y artículos de control: 7 de 7 pruebas correctas.

| Prueba | Resultado |
|---|---|
| Ensayo con `ROLLBACK` | No cambia nada |
| Aplicación con `COMMIT` | Las 66 secciones quedan iguales al objetivo |
| Otro sitio, artículos y páginas | Intactos |
| Metadato `_eze` de los globales | Se conserva |
| Segunda ejecución | Aborta (cambios desde el respaldo) |
| Edición concurrente en una sección fuera del plan | Aborta sin escribir |
| Reversión | Devuelve exactamente el respaldo |

**Render validado:**
- **Montaje:** un build en modo CMS (`VITE_CMS_LOCAL_ONLY=false`) recibió el estado objetivo interceptando las RPC, sin salir a Supabase, y se comparó con el build local aprobado.
- **Resultado:** `body` **idéntico en las 20 capturas**: 10 rutas, en escritorio y en móvil, con DOM y título.
- **Control negativo:** con el contenido actual de Supabase, 18 de las 20 capturas difieren. Esto confirma que la prueba detecta cambios.

**Pasos (con tu autorización):**

1. **Respaldo:** ejecutar Q1 a Q3 de [05-etapa4-respaldo.sql](sql/05-etapa4-respaldo.sql) y guardar `claudia-cms-backup-etapa4.json`.
2. **Preparación:** de mi lado, sin escrituras.
   - Verificar el respaldo.
   - Generar el plan y la reversión:
     ```powershell
     npm run cms:content-plan -- --owner claudia-cms-backup-etapa4.json --out ..\claudia-sanchez-cms-backups\<fecha>_owner-etapa4
     npm run cms:restore-sql -- claudia-cms-backup-etapa4.json > ..\claudia-sanchez-cms-backups\<fecha>_owner-etapa4\restaurar.sql
     ```
   - Comprobar que el estado objetivo sea idéntico al provisional.
   - Repetir con el respaldo real el ensayo en Postgres embebido y la comparación de render.
3. **Ensayo en Supabase:** ejecutar `aplicar.sql` **tal cual** en el SQL Editor. Debe terminar sin errores, con el aviso «Validación final correcta». Como termina en `ROLLBACK`, no escribe nada.
4. **Aplicación:** con tu autorización, cambiar la última línea `rollback;` por `commit;` y ejecutarlo. Si aparece «El contenido cambió desde el respaldo», no se aplica nada: hay que tomar un respaldo nuevo y volver al paso 2.
5. **Verificación posterior:** de mi lado, solo lecturas.
   - `npm run cms:backup` y `npm run cms:content-plan -- --public <nueva carpeta>`. Esperado: **0 cambios** (291 campos iguales y 0 claves fuera del esquema).
   - `npm run cms:sync-preview -- --public <nueva carpeta>`. Esperado: 0 elementos pendientes y **0 valores distintos**.
   - Repetir la comparación de render en modo CMS con los datos reales.
   - Comprobar que la web publicada sigue con el mismo bundle y sin consultas de secciones.

## 5. Procedimiento de reversión

El `restaurar.sql` se genera desde el **nuevo** respaldo con `npm run cms:restore-sql`, el generador validado en la 3B.

- **Qué restaura:** el `content` (y `name`/`field_schema`) de las 66 secciones y el `content` de los 2 globales, `_eze` incluido. Se probó en Postgres embebido: el resultado es idéntico al respaldo.
- **Qué borra:** solo las filas creadas después del respaldo. La Etapa 4 no crea filas, así que no borra nada.
- **Alcance y cierre:** está acotado al sitio de Claudia y termina en `ROLLBACK` hasta que se autorice.
- **Efecto secundario:** también descarta cualquier edición hecha en el CMS después del respaldo.

Los artículos y la web publicada no necesitan reversión.

## 6. Riesgos y verificaciones pendientes

| Riesgo | Mitigación |
|---|---|
| Triggers no visibles en las migraciones que reescriban `content` | Q2; además, el ensayo con `ROLLBACK` en Supabase lo pondría en evidencia |
| Ediciones en el CMS entre el respaldo y la aplicación | Detección de cambios concurrentes en las 68 filas: aborta sin escribir. No dar acceso a Claudia hasta terminar |
| Quitar las 4 claves fuera del esquema | Están en el respaldo. Sin quitarlas, Enfoque mostraría 2 párrafos no aprobados en modo CMS |
| Bajas de ítems de colección (Inicio, Personas, Empresas) | Necesarias para igualar el contenido aprobado; todos los ítems quedan en el respaldo |
| Tamaño del SQL (~90 KB) | Aceptado por el SQL Editor. Si no, se puede dividir en dos partes con la misma protección |
| La web publicada | Sigue con `VITE_CMS_LOCAL_ONLY=true`: no lee secciones ni globales, así que la Etapa 4B le resulta invisible |

**Verificaciones de esta etapa:**
- **Web publicada:** sigue con el bundle `index-XHxkDVWy.js` y la variable compilada como `true`.
- **Contenido aprobado:** intacto, con `npm test` en verde y el manifiesto igual a los fallbacks.
- **Manifiesto estructural:** sin cambios pendientes. La vista previa da 0 páginas, 0 secciones y 0 campos por crear, y 0 conflictos.
- **Artículos:** los 18 están fuera del alcance (el SQL no referencia `articles`) y son idénticos a la lectura posterior a la 3B.

## 7. ¿Está lista la Etapa 4B?

**Todavía no.** Falta solo el respaldo owner posterior a la 3B (Q1) y los resultados de Q2 y Q3.

Todo lo demás está preparado y probado: el inventario, el plan de colecciones, el SQL con detección de cambios concurrentes, la reversión, el ensayo en Postgres y la validación del render. Cuando reciba el respaldo, genero el SQL definitivo, repito las pruebas con los datos reales y te confirmo si la 4B queda lista para el ensayo en Supabase.

## Archivos de esta etapa

- `scripts/cms-content-plan.mjs` (nuevo): inventario, plan, estado objetivo y SQL de aplicación.
- `docs/sql/05-etapa4-respaldo.sql` (nuevo): respaldo, triggers y conteos, todo de solo lectura.
- `docs/claudia-cms-etapa4a-inventario.md` (generado, provisional desde la lectura pública).
- `package.json`: atajo `cms:content-plan`.
- **Herramientas de prueba locales, fuera del proyecto, en el scratchpad:** comparación de render en modo CMS (`e4-render.mjs`) y ensayo SQL en PGlite (`pg/run-sql-test.mjs`).
