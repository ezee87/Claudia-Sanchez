import content from '../../data/institutional/content.json';
import { careerContent } from '../../data/institutional/careerContent';
import { WHATSAPP_URLS } from '../../data/institutional/whatsapp';
// Contenido editorial de Empresas, Comunidad, Contacto y Gracias (Ejecutivos y el resto se leen de content.json).
for (const [route, sections] of Object.entries(careerContent)) {
  content[route] = { ...(content[route] || {}), ...sections };
}
// Footer › Conectar: el número y el mensaje de WhatsApp salen de whatsapp.js, la única fuente.
if (content['/']?.footer?.whatsapp) content['/'].footer.whatsapp.href = WHATSAPP_URLS.contacto;
export { content };

export { safeHref, safeImage } from '../../utils/safeUrl.js';

// Algunos contenidos publicados conservan el destino provisional del newsletter.
export function newsletterDestination(href) {
  return /^https:\/\/(?:www\.)?linkedin\.com\/(?:newsletters|build-relation\/newsletter-follow)(?:\/|\?)/i.test(href)
    ? content['/'].articulos.newsletter.href
    : href;
}
export { formatDate } from '../../integration/eze-cms/articleShared.js';
export function validItems(value) {
  const seen = new Set();
  return (Array.isArray(value) ? value : []).filter(item => {
    if (!item || typeof item !== 'object' || typeof item._id !== 'string' || seen.has(item._id)) return false;
    seen.add(item._id);
    return item.visible !== 0;
  }).map(item => Object.fromEntries(Object.entries(item).filter(([key,v]) => key==='visible' ? typeof v==='number' : typeof v==='string')));
}
export function publishedArticles(items) {
  const slugs = new Set();
  return validItems(items).filter(a => {
    if (a.status !== 'published' || !a.title || !a.body?.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug) || !/^\d{4}-\d{2}-\d{2}$/.test(a.publishedAt) || !Number.isFinite(Date.parse(a.publishedAt)) || slugs.has(a.slug)) return false;
    slugs.add(a.slug); return true;
  }).sort((a,b) => b.publishedAt.localeCompare(a.publishedAt));
}
export const articleFields = { slug:'', title:'', publishedAt:'', cover:'', alt:'', body:'', status:'draft', visible:1 };

// El sitio publicado todavía devuelve estas versiones anteriores. Sustituir solo esos
// valores permite mostrar la propuesta aprobada y conservar futuras ediciones del CMS.
const oldArticleLead = 'Reflexiones sobre liderazgo, desarrollo profesional, transiciones de carrera y las decisiones que nos permiten construir nuevas etapas con claridad y propósito.';
const previousCopy = {
  "/::sobre-mi": {
    "title": "Conozco las transiciones de carrera desde ambos lados.",
    "paragraph1": "Durante 15 años diseñé la estrategia de talento de multinacionales como Kraft Foods y Diageo: planes de sucesión, desarrollo de líderes y carreras ejecutivas. Estuve en la mesa donde se decide quién crece, quién sucede a quién y quién sale.",
    "paragraph2": "Después de los 40 me tocó vivirlo a mí. Viví una reestructura desde dentro, dejé el corporativo y tuve que volver a ser aprendiz. Más tarde reinicié en otros países. Aprendí que lo que más asusta no es el cambio, sino la transición.",
    "paragraph3": "Hoy mi especialidad es la longevidad de carrera: acompaño a directivos que tienen 20 o 30 años de trabajo por delante, con la mirada de quien decide y de quien ha tenido que reinventarse."
},
  '/articulos::intro': {
    title: 'Artículos',
    paragraph1: oldArticleLead,
    subtitle: 'Un newsletter para líderes que buscan evolucionar más allá de los éxitos convencionales.',
  },
  '/articulos::seo': { title: 'Artículos | Claudia Sánchez Urencio', description: oldArticleLead },
  '/contacto::intro': { paragraph1: 'Cada persona y cada organización enfrenta desafíos diferentes. Me gustaría conocer tu situación y explorar cómo puedo acompañarte.' },
  '/contacto::formulario': { personLabel: 'Servicios para personas' },
  '/contacto::seo': { description: 'Contacta a Claudia Sánchez Urencio por formulario, correo electrónico o WhatsApp.' },
  '/articulos/:slug::pie-articulo': { relatedTitle: 'Continuá leyendo' },
};

export function approvedSection(route, section, current) {
  const previous = previousCopy[route + '::' + section];
  if (!previous || !current) return current;
  const fallback = content[route][section];
  const result = { ...current };
  for (const [key, oldValue] of Object.entries(previous)) {
    if (result[key] === oldValue) result[key] = fallback[key];
  }
  if (route === '/articulos/:slug' && section === 'pie-articulo' && current.back?.label === 'Volver a Artículos') {
    result.back = { ...current.back, label: fallback.back.label };
  }
  return result;
}
