/**
 * Formación y certificaciones de Claudia Sánchez Urencio: única fuente de datos para la sección de Inicio
 * (seis acreditaciones destacadas) y para el catálogo completo («Ver todas las certificaciones»).
 *
 * Campos de cada entrada:
 * - id, name, institution, category, type: obligatorios.
 * - short: sigla de la institución, se muestra entre paréntesis (ICF, WCI).
 * - country, year: solo cuando están confirmados. No se completan por inferencia.
 * - featured: { order, area, part? }. Una entrada destacada aparece en Inicio con ese número y esa área.
 *   Si dos entradas comparten `order` (WCI otorgó dos designaciones en un mismo certificado), Inicio las muestra
 *   juntas en una sola acreditación, en el orden de `part`; en el catálogo cada una queda en su categoría.
 * - image: certificado disponible ({ src, width, height }). Solo documentos revisados uno por uno: nunca logos.
 * - verifyUrl: enlace de verificación revisado (credencial emitida a nombre de Claudia para esa formación).
 * - description: explicación breve opcional.
 * - alsoListedAs: otros nombres con los que la misma formación figuraba en los listados (no se muestran;
 *   documentan los duplicados unificados).
 */

const CERT_DIR = '/assets/claudia-sanchez/certificaciones/web';
const certificate = (file, width, height) => ({ src: `${CERT_DIR}/${file}`, width, height });

/** Tipos de formación: la etiqueta deja claro qué es cada cosa (un taller no se presenta como una certificación). */
export const CREDENTIAL_TYPES = {
  grado: 'Grado académico',
  certificacion: 'Certificación',
  licencia: 'Licencia',
  programa: 'Programa',
  taller: 'Taller',
  metodologia: 'Metodología',
};

export const CREDENTIAL_CATEGORIES = [
  { id: 'academica', title: 'Formación académica', short: 'Académica' },
  { id: 'coaching-ejecutivo', title: 'Coaching ejecutivo y liderazgo', short: 'Coaching ejecutivo' },
  { id: 'carrera', title: 'Carrera, transiciones y coaching de vida', short: 'Carrera y transiciones' },
  { id: 'diagnosticos', title: 'Diagnósticos y metodologías', short: 'Diagnósticos' },
  { id: 'complementaria', title: 'Formación complementaria y facilitación', short: 'Complementaria' },
];

export const CREDENTIALS = [
  // ── Formación académica
  { id: 'licenciatura-psicologia-organizacional', name: 'Licenciatura en Psicología Organizacional', institution: 'Universidad Iberoamericana', country: 'México', year: 2000, category: 'academica', type: 'grado', featured: { order: 1, area: 'Psicología Organizacional' } },
  { id: 'diplomado-desarrollo-organizacional', name: 'Diplomado en Desarrollo Organizacional', institution: 'Universidad Iberoamericana', country: 'México', year: 2005, category: 'academica', type: 'programa' },
  { id: 'master-diversidad-intergeneracional', name: 'Máster en Diversidad Intergeneracional', institution: 'LUXONOMY', country: 'España', year: 2026, category: 'academica', type: 'grado', featured: { order: 2, area: 'Diversidad Intergeneracional' } },

  // ── Coaching ejecutivo y liderazgo
  { id: 'icf-acc', name: 'Associate Certified Coach (ACC)', institution: 'International Coaching Federation', short: 'ICF', year: 2023, category: 'coaching-ejecutivo', type: 'certificacion', featured: { order: 3, area: 'Coaching profesional' }, verifyUrl: 'https://www.credly.com/badges/088b55b6-eb7c-4847-91f8-4f72a1beafee' },
  { id: 'wci-mcelc', name: 'Master Certified Executive Leadership Coach', institution: 'World Coach Institute', short: 'WCI', year: 2023, category: 'coaching-ejecutivo', type: 'certificacion', featured: { order: 4, area: 'Coaching ejecutivo y de carrera', part: 1 }, image: certificate('wci-mccc-mcelc.webp', 1280, 960) },
  { id: 'eec-coach-equipos', name: 'Coach Certificado de Equipos', institution: 'Escuela Europea de Coaching', country: 'México', year: 2011, category: 'coaching-ejecutivo', type: 'certificacion', image: certificate('eec-coach-de-equipos.webp', 1280, 888), alsoListedAs: ['Team Certified Coach — Escuela Europea de Coaching'] },
  { id: 'icc-international-executive-coach', name: 'International Executive Coach', institution: 'International Coaching Community', country: 'México', year: 2007, category: 'coaching-ejecutivo', type: 'certificacion', alsoListedAs: ['Certified International Executive Coach — International Coaching Community'] },

  // ── Carrera, transiciones y coaching de vida
  { id: 'tq-certified-coach', name: 'Transition Certified Coach (TQ Coach)', institution: 'Modern Elder Academy / Coaching.com', year: 2025, category: 'carrera', type: 'certificacion', featured: { order: 5, area: 'Transiciones de carrera' }, image: certificate('tq-certified-coach.webp', 1364, 1929) },
  { id: 'careereq-licensed-coach', name: 'Career Intelligences Licensed Coach', institution: 'CareerEQ', country: 'Australia', year: 2024, category: 'carrera', type: 'licencia' },
  { id: 'wci-mccc', name: 'Master Certified Career Coach', institution: 'World Coach Institute', short: 'WCI', year: 2023, category: 'carrera', type: 'certificacion', featured: { order: 4, area: 'Coaching ejecutivo y de carrera', part: 2 }, image: certificate('wci-mccc-mcelc.webp', 1280, 960) },
  { id: 'ncda-cmcs', name: 'Certified Master of Career Services (CMCS)', institution: 'NCDA', year: 2023, category: 'carrera', type: 'certificacion' },
  { id: 'ict-coaching-vida', name: 'Coaching de Vida Humanista', institution: 'ICT', country: 'México', year: 2016, category: 'carrera', type: 'certificacion', image: certificate('ict-coaching-de-vida.webp', 1280, 960), alsoListedAs: ['Certificación Coaching de Vida — ICT'] },

  // ── Diagnósticos y metodologías
  { id: 'leadership-circle-profile', name: 'Leadership Circle Profile 360', year: 2026, category: 'diagnosticos', type: 'metodologia' },
  { id: 'innermetrix-cic', name: 'Certified Innermetrix Consultant', institution: 'Innermetrix', year: 2026, category: 'diagnosticos', type: 'certificacion', image: certificate('innermetrix-cic.webp', 1280, 918) },
  { id: 'fascinate-advisor', name: 'How to Fascinate® Certified Advisor', institution: 'Fascinate, Inc.', year: 2023, category: 'diagnosticos', type: 'certificacion', featured: { order: 6, area: 'Diagnósticos de liderazgo' }, image: certificate('fascinate-certified-advisor.webp', 1280, 1013) },
  { id: 'lominger-leadership-architect', name: 'Leadership Architect® 101: Competency Modeling', institution: 'Lominger', year: 2004, category: 'diagnosticos', type: 'metodologia', description: 'Metodología de competencias.', alsoListedAs: ['Lominger — metodología de competencias'] },
  { id: 'ddi-liderazgo', name: 'Desarrollo y evaluación de liderazgo', institution: 'DDI', category: 'diagnosticos', type: 'metodologia' },
  { id: 'situational-leadership-ii', name: 'Situational Leadership II', institution: 'Blanchard', category: 'diagnosticos', type: 'metodologia', description: 'Train the Trainer.' },

  // ── Formación complementaria y facilitación
  { id: 'tec-estandar-impacto-acompanamiento', name: 'Estándar del Impacto en Acompañamiento', institution: 'Tecnológico de Monterrey', year: 2026, category: 'complementaria', type: 'programa', verifyUrl: 'https://www.credential.net/a80f83e5-f9d1-434f-8633-0737d0977a15' },
  { id: 'fearless-culture-design', name: 'Culture Design Masterclass', institution: 'Fearless Culture', year: 2023, category: 'complementaria', type: 'programa' },
  { id: 'tec-taller-inspira', name: 'Taller para Certificación Inspira', institution: 'Tecnológico de Monterrey', year: 2023, category: 'complementaria', type: 'taller', image: certificate('tec-taller-inspira.webp', 1000, 1280) },
  { id: 'jii-intercultural-facilitator', name: 'Intercultural Facilitator', institution: 'Japan Intercultural Institute', year: 2023, category: 'complementaria', type: 'programa' },
  { id: 'jii-brain-mind-culture', name: 'Brain, Mind & Culture Masterclass', institution: 'Japan Intercultural Institute', year: 2023, category: 'complementaria', type: 'programa', image: certificate('jii-brain-mind-culture.webp', 1229, 890) },
  { id: 'iamremarkable-facilitator', name: 'Remarkable Facilitator', institution: '#IAmRemarkable', year: 2023, category: 'complementaria', type: 'programa' },
  { id: 'tec-aplicaciones-digitales', name: 'Taller de Aplicaciones Digitales para el Aprendizaje Interactivo', institution: 'Tecnológico de Monterrey', year: 2023, category: 'complementaria', type: 'taller', verifyUrl: 'https://www.credential.net/16c96da9-3677-4bc1-92a9-7abb3fe2f616#acc.wugTn17A' },
  { id: 'tec-experiencias-virtuales', name: 'Experiencias Virtuales de Aprendizaje Interactivo', institution: 'Tecnológico de Monterrey', year: 2022, category: 'complementaria', type: 'taller', verifyUrl: 'https://www.credential.net/bd3c2b19-09b2-43d8-a0ef-f9b257c6bebe' },
  { id: 'biographical-career-coach', name: 'Biographical and Career Coach', institution: 'Filomena Rosas Brasil', year: 2020, category: 'complementaria', type: 'programa' },
  { id: 'coaching-play-facilitator', name: 'Coaching Play Facilitator', institution: 'GP Meraki Consultores', year: 2021, category: 'complementaria', type: 'certificacion', image: certificate('coaching-play-facilitador.webp', 1280, 986) },
  { id: 'ddi-target-selection', name: 'Target and Selection Train the Trainers', institution: 'DDI', category: 'complementaria', type: 'programa' },
];

/** «Institución (SIGLA)», tal como se presenta en las fichas. */
export function institutionLabel(entry) {
  if (!entry.institution) return '';
  return entry.short ? `${entry.institution} (${entry.short})` : entry.institution;
}

/** Línea secundaria de una ficha: institución, país y año (solo los datos que existen). */
export function credentialMeta(entry, { withYear = true } = {}) {
  return [institutionLabel(entry), entry.country, withYear ? entry.year : null].filter(Boolean).join(' · ');
}

/**
 * Las acreditaciones destacadas de Inicio, en su orden. Se derivan del catálogo (no se duplican): las entradas que
 * comparten `featured.order` se unen en una sola acreditación.
 */
export function featuredCredentials(entries = CREDENTIALS) {
  const groups = new Map();
  for (const entry of entries) {
    if (!entry.featured) continue;
    const group = groups.get(entry.featured.order) || [];
    group.push(entry);
    groups.set(entry.featured.order, group);
  }
  return [...groups.entries()].sort(([a], [b]) => a - b).map(([order, group]) => {
    const parts = [...group].sort((a, b) => (a.featured.part || 0) - (b.featured.part || 0));
    const [first] = parts;
    return {
      id: parts.map(part => part.id).join('+'),
      order,
      area: first.featured.area,
      name: parts.map(part => part.name).join(' y '),
      institution: first.institution,
      short: first.short,
      country: first.country,
      year: first.year,
      image: parts.find(part => part.image)?.image,
      verifyUrl: parts.find(part => part.verifyUrl)?.verifyUrl,
      description: parts.find(part => part.description)?.description,
    };
  });
}

/** El catálogo agrupado por categoría, en el orden de las categorías. */
export function credentialsByCategory(entries = CREDENTIALS) {
  return CREDENTIAL_CATEGORIES.map(category => ({ ...category, items: entries.filter(entry => entry.category === category.id) }))
    .filter(category => category.items.length > 0);
}
