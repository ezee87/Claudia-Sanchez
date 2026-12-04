# Plan · Que Eze CMS tenga todo el contenido actual (2026-12-01)

**Objetivo:** que Supabase / Eze CMS contenga exactamente lo que hoy se ve en local (el commit `9eb1a2a`), para poder pasar `VITE_CMS_LOCAL_ONLY` a `false` sin que reaparezcan textos anteriores.

**Estado de este documento:** solo preparación. No se escribió nada en Supabase, ni en Eze CMS, ni en Vercel. La única operación remota fue una lectura pública (`npm run cms:backup`, RPC con la clave anon).

## 0. Por qué «Importar JSON» solo no alcanza

`sync_site_manifest` crea páginas, secciones y campos que faltan (las secciones nuevas llegan con su `initialContent`), pero **nunca reemplaza valores existentes ni agrega ítems a colecciones**. Por eso hacen falta dos pasos: importar el manifiesto (estructura) y reconciliar los valores existentes (SQL).

## 1. Qué hay hoy en Supabase frente al local

Respaldo **owner** del 2026-12-02 03:36 UTC (`claudia-cms-backup-2026-12-01.json`, ignorado por git): 10 páginas, 57 secciones, 2 globales. Vista previa: `../claudia-sanchez-cms-backups/vista-previa-owner-2026-12-01.md`.

> La herramienta `cms:sync-preview` busca las secciones por la ruta del manifiesto y la página de Ejecutivos sigue en Supabase como `/personas` (clave `personas`), así que su informe cuenta como «nuevas» las 6 secciones de Ejecutivos que ya existen. Las cifras de abajo salen de repetir la vista previa sobre una copia del respaldo con esa ruta ya renombrada (el original no se tocó).

| | Cantidad |
|---|---|
| Páginas nuevas / existentes | 0 / 10 |
| Cambios de ruta | 1: `personas` `/personas` → `/ejecutivos` (nombre «Personas» → «Ejecutivos»), esperado |
| Secciones nuevas / existentes | 9 / 50 |
| Campos nuevos en secciones y globales existentes | 36 (incluye `programLabel`) |
| Valores existentes distintos del local (la importación **no** los cambia) | 86 |
| Conflictos | **1** |

**Secciones nuevas (9):** `/` › `por-que-conmigo`, `resultados`, `momentos`; `/ejecutivos` › `diferencial`, `herramientas`, `programas`, `trayectoria`; `/empresas` › `herramientas`; `/diseno-de-carrera` › `programs`. Son exactamente las que faltaban en el build de Vercel, junto con las de Ejecutivos que se verán al renombrar la ruta.

**Secciones remotas fuera del manifiesto (la sync no las toca, quedan huérfanas):** `/` › `servicios`, `enfoque`, `navbar`, `footer`; `/diseno-de-carrera` › `approach`, `about`; `/personas` › `servicios`.

**Valores distintos que hoy ganarían en modo CMS** (por eso hay que reconciliar): hero, sobre-mi, testimonios (Inicio, Ejecutivos, Empresas, Diseño de Carrera), artículos, contacto, SEO, Empresas, Comunidad y varias secciones de la landing.

### Conflicto bloqueante

`/` › `sobre-mi.credentials`: en Supabase es una **colección** de 5 certificaciones (todas con `visible: 0`, estado «pendiente»), y el manifiesto la declara como **texto**. Hay que corregirlo antes de importar.

La lista antigua queda guardada en el respaldo. La web actual muestra las credenciales desde `src/data/institutional/certifications.js`.

## 2. Pasos

Cada paso es una decisión tuya; no se ejecuta nada sin autorización.

### Paso A · Respaldo completo (solo lectura) — **HECHO**
1. En el SQL Editor de Supabase, ejecutar **Q1** de `docs/sql/05-etapa4-respaldo.sql` y guardar la celda `backup` como `claudia-cms-backup-2026-12-01.json` en la raíz del proyecto (ya está en `.gitignore`).
2. Pasarme el archivo. Con él regenero la vista previa de importación en modo `--owner` (verifica claves de página y `field_schema`):
   ```powershell
   npm run cms:sync-preview -- --owner claudia-cms-backup-2026-12-01.json --out ..\claudia-sanchez-cms-backups\vista-previa-owner.md
   ```

### Paso B · Resolver el conflicto de `credentials`
Una sola sentencia, atómica y con guarda: solo actúa si el valor sigue siendo una colección, así que si se ejecuta dos veces no hace nada la segunda. Debe devolver **1 fila**:
```sql
update public.sections s
set content = jsonb_set(s.content, '{credentials}', to_jsonb('Master Career & Leadership Coach acreditada por la ICF · Máster en Diversidad Intergeneracional'::text))
from public.pages p
where p.id = s.page_id and p.site_id = '1875d747-0758-4c09-b5b3-935a6ace0249'
  and p.route = '/' and s.key = 'sobre-mi' and jsonb_typeof(s.content->'credentials') = 'array'
returning s.key, jsonb_typeof(s.content->'credentials') as tipo_nuevo;  -- esperado: sobre-mi · string
```
Reversión: la lista original de 5 certificaciones está en el respaldo owner (`/` › `sobre-mi` › `credentials`). Después repetir el respaldo y `cms:sync-preview --owner`: debe dar **0 conflictos**.

### Paso C · Importar el manifiesto
1. Confirmar `npm test` en verde (lo está en `9eb1a2a`) y que `claudia-sanchez.manifest.json` es el del commit.
2. Eze CMS con el usuario owner → sitio Claudia Sánchez → «Sincronizar manifiesto» → «Importar JSON» → `src/integration/eze-cms/claudia-sanchez.manifest.json`.
3. Revisar la vista previa del panel y compararla con la sección 1 (0 páginas nuevas, 9 secciones nuevas, 36 campos nuevos). El único cambio de ruta aceptable es `/personas` → `/ejecutivos` (clave `personas`, que se conserva). Si aparece cualquier otra página nueva, otro cambio de ruta o un conflicto, **no confirmar**.
4. «Confirmar sincronización».
5. Verificar: `npm run cms:backup` y `npm run cms:sync-preview -- --public <carpeta nueva>` → 0 páginas, secciones y campos pendientes, y unos 72 valores distintos.

### Paso D · Reconciliar los valores (SQL generado)
1. Nuevo respaldo owner (Q1), ya con la estructura importada.
2. Generar el plan y el SQL:
   ```powershell
   npm run cms:content-plan -- --owner <respaldo-nuevo.json> --out ..\claudia-sanchez-cms-backups\<fecha>_owner-reconciliacion --definitivo
   ```
   El generador solo toca campos del manifiesto cuyo valor difiere, conserva el `_id` remoto cuando es la misma persona o elemento, y no toca páginas, rutas, `field_schema`, `settings`, artículos ni otros sitios.
3. Ejecutar primero `ensayo-reforzado.sql` (termina en `rollback`), y solo si no da errores, `aplicar-DEFINITIVO-commit.sql`. Nadie debe editar el CMS mientras tanto.
4. Verificar: `cms:content-plan --public` debe dar 0 cambios, y la vista previa 0 valores distintos.

### Paso E · Activar el modo CMS (opcional, después de D)
1. En Vercel, `VITE_CMS_LOCAL_ONLY=false` en Production.
2. Redesplegar. Con el modo CMS el build **se detiene** si falta alguna sección en Supabase, lo que sirve de control.
3. Comparar la web publicada con la local en las cuatro páginas de testimonios.

## 3. Reversión
- Estructura (C): borrar la página `/ejecutivos` y las secciones creadas, o `restaurar.sql` generado con `npm run cms:restore-sql -- <respaldo>` (termina en `rollback`).
- Valores (D): `restaurar.sql` del propio plan.
- Producción (E): volver `VITE_CMS_LOCAL_ONLY` a `true` y redesplegar.

## 4. Riesgos
| Riesgo | Mitigación |
|---|---|
| Ediciones en el CMS entre el respaldo y la aplicación | El SQL definitivo aborta si el contenido cambió desde el respaldo |
| Quedan testimonios viejos si se activa el modo CMS antes de D | Hacer D antes de E; Supabase tiene prioridad sobre el código |
| Enlaces de LinkedIn por testimonio | Quedan vacíos (`linkedinUrl: ""`); se cargan desde el CMS cuando haya una URL directa |
