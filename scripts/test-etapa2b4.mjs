import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ARTICLE_SLUG_REDIRECTS } from '../src/integration/eze-cms/articleSlugRedirects.js';

const root = new URL('../', import.meta.url);
const approved = fs.readFileSync(new URL('docs/seo-etapa2b-metadatos-definitivos.md', root), 'utf8');
const sql = fs.readFileSync(new URL('docs/sql/10-etapa2b4-aplicar-metadatos-slugs.sql', root), 'utf8');
const vercel = JSON.parse(fs.readFileSync(new URL('vercel.json', root), 'utf8'));

const rows = [...approved.matchAll(/^\| (\d{2}) \| `([0-9a-f-]{36})` \| (.*?) \| (.*?) \| (.*?) \| `([^`]+)` \| (`([^`]+)`|Sin cambio) \|$/gm)]
  .map(match => ({ number: match[1], id: match[2], title: match[3], seo: match[4], meta: match[5], oldSlug: match[6], newSlug: match[8] || null }));
assert.equal(rows.length, 18, 'El documento aprobado debe contener 18 artículos');
assert.equal(new Set(rows.map(row => row.id)).size, 18);
assert.equal(new Set(rows.map(row => row.seo)).size, 18);
assert.equal(new Set(rows.map(row => row.meta)).size, 18);

for (const row of rows) {
  const tuple = [row.id, row.oldSlug, row.newSlug, row.seo, row.meta];
  for (const value of tuple.filter(Boolean)) assert.ok(sql.includes(`'${value.replaceAll("'", "''")}'`), `${row.number}: falta en SQL: ${value}`);
}

const migrations = rows.filter(row => row.newSlug);
assert.equal(migrations.length, 6);
assert.deepEqual(ARTICLE_SLUG_REDIRECTS, Object.fromEntries(migrations.map(row => [row.oldSlug, row.newSlug])));

for (const { oldSlug, newSlug } of migrations) {
  for (const prefix of ['/articulos/', '/newsletter/']) {
    for (const suffix of ['', '/']) {
      const rule = vercel.redirects.find(item => item.source === `${prefix}${oldSlug}${suffix}`);
      assert.deepEqual(rule, { source: `${prefix}${oldSlug}${suffix}`, destination: `/articulos/${newSlug}`, permanent: true }, `${prefix}${oldSlug}${suffix}`);
    }
  }
}

const genericNewsletter = vercel.redirects.findIndex(rule => rule.source === '/newsletter/:slug');
assert.ok(genericNewsletter > -1);
for (const oldSlug of Object.keys(ARTICLE_SLUG_REDIRECTS)) {
  assert.ok(vercel.redirects.findIndex(rule => rule.source === `/newsletter/${oldSlug}`) < genericNewsletter, 'La redirección específica debe preceder a la genérica');
}
assert.deepEqual(vercel.rewrites.map(rule => rule.source), ['/articulos/:slug'], 'No debe existir un fallback que convierta 404 en 200');
assert.match(sql, /set seo_title=e\.seo_title,\s*meta_description=e\.meta_description/);
assert.match(sql, /set slug=e\.new_slug/);
assert.ok(!/set\s+(title|content|excerpt|published_at|original_published_at|source_url|cover_image)\s*=/i.test(sql), 'El SQL no modifica campos editoriales protegidos');

console.log('Etapa 2B.4 OK: 18 metadatos aprobados, 6 slugs y redirecciones sincronizados');
