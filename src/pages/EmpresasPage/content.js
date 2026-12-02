// Utilidades de texto de Empresas, sin dependencias de navegador (las usan la página y los tests).
// Ninguna modifica el texto: solo lo reparten en piezas para componerlo; unir las piezas devuelve el original.

/**
 * Momentos de un programa, escritos en un solo campo del CMS: un bloque por momento (separados por una línea en blanco);
 * la primera línea es el título («01. Diagnóstico») y el resto, la descripción.
 */
export function parsePhases(value = '') {
  return String(value || '').split(/\r?\n\s*\r?\n/).map(block => block.trim()).filter(Boolean).map(block => {
    const [title, ...lines] = block.split(/\r?\n/);
    const match = /^(\d+\.)\s+(.+)$/.exec(title.trim());
    return { title: title.trim(), number: match ? match[1] : '', name: match ? match[2] : title.trim(), text: lines.join(' ').trim() };
  });
}

/** Resultado: la primera oración es la conclusión; lo que sigue (si existe), su respaldo. */
export function splitResult(value = '') {
  const text = String(value || '');
  const match = /^(.+?[.!?])\s+(\S[\s\S]*)$/.exec(text);
  return match ? { conclusion: match[1], rest: match[2] } : { conclusion: text, rest: '' };
}

/** Referencias de casos separadas por punto y coma; cada tramo conserva su puntuación original. */
export function splitCases(value = '') {
  return String(value || '').split(/(?<=;)\s+/).map(part => part.trim()).filter(Boolean);
}

// Old published sections must not replace the newly supplied recommendations.
// Accept subsequent CMS edits, including collection order/visibility, normally.
export function resolveBusinessTestimonials(remote, fallback) {
  if (!remote || /pendientes de verificaci[oó]n/i.test(remote.title || '')
    || /se publicar[aá]n cuando/i.test(remote.paragraph1 || '')) return fallback;
  return remote;
}
