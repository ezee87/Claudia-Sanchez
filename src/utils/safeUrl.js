// Sin dependencias de navegador: también lo usa la función de Vercel que renderiza artículos (api/articulo.js).

// Rutas internas que cambiaron de URL. Los enlaces guardados antes del cambio (globales y secciones publicados en Eze CMS,
// cuerpos de artículos) apuntan directo a la ruta nueva, sin pasar por la redirección 301 de vercel.json.
export const LEGACY_ROUTES = { '/personas': '/ejecutivos' };

/** Reescribe una ruta interna antigua («/personas», «/personas#x», «/personas?y») a la vigente; el resto no cambia. */
export function currentPath(value) {
  const match = /^(\/[^?#]*?)\/?([?#].*)?$/.exec(value);
  const target = match && LEGACY_ROUTES[match[1]];
  return target ? target + (match[2] || '') : value;
}

export function safeHref(value, fallback = '/contacto') {
  if (typeof value !== 'string' || !value.trim() || /[\u0000- \\]/.test(value)) return fallback;
  if (value.startsWith('/') && !value.startsWith('//')) return currentPath(value);
  if (/^#[\w-]+$/.test(value)) return value;
  try { if (['https:', 'http:', 'mailto:', 'tel:'].includes(new URL(value).protocol)) return value; } catch { /* use safe local destination */ }
  return fallback;
}
export function safeImage(value, fallback = '') {
  const url = safeHref(value, fallback);
  return /^(https?:\/\/|\/(?!\/))/.test(url) ? url : fallback;
}

export function linkedInSource(value) {
  try {
    const url = new URL(value);
    if (/^https?:$/.test(url.protocol) && /(^|\.)linkedin\.com$/i.test(url.hostname) && !url.username && !url.password && url.pathname !== '/') return url.href;
  } catch { /* An absent or invalid source has no public link. */ }
  return '';
}

// Preserve the existing channel and parameters of each CTA.
export function contactCtaHref(href, type, service) {
  if (!/^\/contacto\/?(?:[?#]|$)/.test(href)) return href;
  const url = new URL(href, 'https://local.invalid');
  url.searchParams.set('tipo', type);
  if (service) url.searchParams.set('servicio', service);
  return url.pathname + url.search + url.hash;
}
