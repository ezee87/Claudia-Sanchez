// Fotos pesadas con versión WebP liviana junto al original. El CMS guarda la ruta del PNG:
// se traduce solo al pintar, así no hace falta cambiar contenido y las imágenes subidas al CMS no se tocan.
const OPTIMIZED = new Set([
  '/assets/claudia-sanchez/claudia-bg-contacto.png',
  '/assets/claudia-sanchez/claudia-bg-hero.png',
  '/assets/claudia-sanchez/claudia-hero.png',
]);

export const optimizedImage = (src) => (OPTIMIZED.has(src) ? src.replace(/\.png$/, '.webp') : src);
