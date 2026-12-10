// Copy de la landing /diseno-de-carrera (versión definitiva: Diseño de Carrera con dos programas).
// Recorrido: hero → el siguiente movimiento → método LIFE → Reconexión / Plenitud → testimonios y cierre.
// Los textos son literales de la versión aprobada por Claudia: no se reescriben ni se resumen.
// Los textos de varios párrafos se guardan en un único string separado por línea en blanco ("\n\n");
// un "\n" simple es un salto de línea dentro del mismo párrafo.
import { BOOKING_URL } from './booking.js';

export const site = {
  meta: {
    title: 'Diseño de Carrera | Claudia Sánchez Urencio',
    description:
      'Acompaño a directivos a anticipar y repensar su transición de manera estratégica, para que cada transición sea el inicio de lo que sigue, con un nuevo propósito y las mejores herramientas de empleabilidad.',
  },

  brand: 'Claudia Sánchez Urencio',

  // Orden definitivo de la navegación; cada id corresponde a una sección existente.
  // «Agendar» es el botón del header (ctaLink) y agenda en Calendly.
  nav: [
    { id: 'situaciones', label: 'Tu siguiente movimiento' },
    { id: 'metodo-life', label: 'Método LIFE' },
    { id: 'programas', label: 'Los programas' },
    { id: 'testimonios', label: 'Testimonios' },
  ],

  hero: {
    eyebrow: 'DISEÑO DE CARRERA',
    title: 'No solo diseñes tu carrera.',
    highlightedTitle: 'Diseña lo que sigue.',
    subtitle:
      'Acompaño a directivos a anticipar y repensar su transición de manera estratégica, para que cada transición sea el inicio de lo que sigue, con un nuevo propósito y las mejores herramientas de empleabilidad.',
    complement: 'CAREER LONGEVITY · ESTRATEGIA DE CARRERA EJECUTIVA',
  },

  // Dos momentos, uno por programa: `label` es el título, `text` la descripción y `href` el ancla interna de su programa.
  situations: {
    eyebrow: 'EL SIGUIENTE MOVIMIENTO',
    title: 'Has construido una carrera. ¿Qué quieres construir ahora?',
    intro: 'Una carrera exitosa también merece un plan para lo que viene.',
    items: [
      {
        _id: 'reconexion',
        number: '01',
        descriptor: 'TRANSICIÓN DE CARRERA',
        label: 'Reconexión Profesional',
        text: 'Estás en transición y buscas tu siguiente paso.',
        actionLabel: 'Conocer Reconexión',
        href: '#reconexion-profesional',
      },
      {
        _id: 'plenitud',
        number: '02',
        descriptor: 'DISEÑO DE CARRERA A LARGO PLAZO',
        label: 'Plenitud Profesional',
        text: 'Tu carrera va bien, pero ya piensas en lo que sigue.',
        actionLabel: 'Conocer Plenitud',
        href: '#plenitud-profesional',
      },
    ],
  },

  // Método LIFE: cuatro dimensiones (no son etapas). `label` es el nombre, `question` la pregunta y `text` la descripción.
  life: {
    eyebrow: 'MÉTODO LIFE',
    title: 'Una mirada integral a tu carrera.',
    intro:
      'El método LIFE conecta cuatro componentes para diseñar una estrategia profesional alineada con la vida que quieres construir.',
    dimensions: [
      {
        _id: 'life-priorities',
        id: 'life-priorities',
        letter: 'L',
        label: 'Life Priorities',
        question: '¿Qué vida quieres que sostenga tu carrera?',
        text: 'Exploramos tus prioridades a través de seis esferas: identidad, salud, finanzas, relaciones, carrera y legado.',
      },
      {
        _id: 'inner-drivers',
        id: 'inner-drivers',
        letter: 'I',
        label: 'Inner Drivers',
        question: '¿Qué te mueve realmente?',
        text: 'Identificamos tus talentos, motivaciones, valores y aquello que da sentido a tus decisiones.',
      },
      {
        _id: 'future-strategy',
        id: 'future-strategy',
        letter: 'F',
        label: 'Future Strategy',
        question: '¿Hacia dónde vas en los próximos años?',
        text: 'Exploramos escenarios y oportunidades para construir tu estrategia y hoja de ruta profesional.',
      },
      {
        _id: 'external-positioning',
        id: 'external-positioning',
        letter: 'E',
        label: 'External Positioning',
        question: '¿Cómo te ve el mercado?',
        text: 'Trabajamos tu narrativa profesional, CV, LinkedIn, red de contactos y posicionamiento.',
      },
    ],
    // Declaración editorial de Claudia: cierre del método y puente visual hacia los programas.
    statement:
      'Cuando una carrera se mueve, se mueve todo lo demás.\nPor eso mi mirada va más allá de la posición: diseño tu carrera completa con un enfoque integral.\nSubir, moverte o reinventarte: lo importante es progresar.',
  },

  // Dos programas de Diseño de Carrera con igual jerarquía: no son niveles comerciales de un mismo paquete.
  // Cada `_id` es también el ancla del programa (/diseno-de-carrera#reconexion-profesional, #plenitud-profesional).
  programs: {
    eyebrow: 'DOS CAMINOS, UNA ESTRATEGIA',
    title: 'Elige cómo quieres construir tu siguiente etapa.',
    intro: 'Dos programas de diseño de carrera para momentos profesionales diferentes.',
    resultLabel: 'TE LLEVAS',
    // Las cuatro áreas del ecosistema de especialistas de Plenitud (sin nombres de especialistas).
    ecosystemLabel: 'Ecosistema de especialistas de Plenitud Profesional',
    ecosystem: ['Búsqueda ejecutiva', 'Planeación financiera', 'Bienestar', 'Desarrollo de fortalezas'],
    items: [
      {
        _id: 'reconexion-profesional',
        name: 'Reconexión Profesional',
        descriptor: 'Transición de carrera',
        summary: 'Estás en transición y no sabes cuál es tu siguiente paso, ni cómo empezar a buscarlo.',
        support:
          'Reconectas con quién eres hoy y con tus fortalezas, defines hacia dónde ir, construyes tu narrativa, CV y LinkedIn, mapeas empresas y caminos, y activas tu red. Incluye sesiones con Head Hunter.',
        differential: '',
        result: 'Tu One Pager de estrategia, tus herramientas actualizadas (narrativa, CV y LinkedIn) y un plan de visibilidad activado.',
        ctaLabel: 'Quiero explorar Reconexión',
        ctaHref: BOOKING_URL,
      },
      {
        _id: 'plenitud-profesional',
        name: 'Plenitud Profesional',
        descriptor: 'Diseño de carrera a largo plazo',
        summary: 'Tu carrera va bien, pero ya piensas en lo que sigue. Diséñalo antes de que llegue.',
        support:
          'Todo lo de Reconexión, más diseño y planeación estratégica de carrera a largo plazo y rutas paralelas (consultoría, consejos, proyecto propio).',
        differential:
          'Un ecosistema de especialistas que trabajan conmigo como equipo: búsqueda ejecutiva, planeación financiera, bienestar y desarrollo de fortalezas.',
        result: 'Una estrategia de carrera para los próximos años, sostenible en lo profesional, lo financiero y lo personal.',
        ctaLabel: 'Quiero explorar Plenitud',
        ctaHref: BOOKING_URL,
      },
    ],
  },

  // Cierre de conversión, integrado a continuación de los testimonios.
  closing: {
    eyebrow: 'TU SIGUIENTE MOVIMIENTO',
    title: 'Tu siguiente etapa comienza con una conversación.',
    text: 'Conversemos sobre el momento profesional que estás viviendo y las posibilidades que quieres explorar para tu futuro.',
  },

  footer: {
    line: 'Executive Career Coach & Advisor',
    description: 'Acompaño a ejecutivos con experiencia a diseñar su siguiente etapa profesional con claridad y estrategia.',
    copyright: '© 2026',
  },

  // Retrato proporcionado para el concepto. Reemplazar solo con un asset autorizado para publicación.
  portrait: {
    src: '/assets/claudia-sanchez/claudia-hero.png',
    alt: 'Retrato de Claudia Sánchez Urencio',
    width: 960,
    height: 1200,
    placeholderLabel: 'FOTOGRAFÍA A INCORPORAR',
  },
};
