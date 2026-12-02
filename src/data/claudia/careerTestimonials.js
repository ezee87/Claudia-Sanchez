// Recomendaciones reales aprobadas por Claudia para la landing /diseno-de-carrera; las citas son textuales y no se editan.
const BASE = '/assets/claudia-sanchez/testimonials';

// Cada tarjeta enlaza solo a su propia recomendación (`linkedinUrl`); sin una URL directa verificada no se muestra el botón.
// LINKEDIN_RECOMMENDATIONS_URL es la página general de recomendaciones y ya no sirve de sustituto por tarjeta.
export const LINKEDIN_RECOMMENDATIONS_URL = 'https://www.linkedin.com/in/claudiasanchezurencio/details/recommendations/?detailScreenTabIndex=0';
export const LINKEDIN_SOURCE_LABEL = 'Ver recomendación en LinkedIn';

export const careerTestimonials = {
  eyebrow: 'EXPERIENCIAS REALES',
  title: 'Decisiones importantes. Experiencias que hablan por sí solas.',
  items: [
    {
      _id: 'aldo-barrios',
      author: 'Aldo Barrios',
      role: 'Managing Director',
      programLabel: 'Reconexión Profesional',
      quote: 'I had the chance to work with Claudia, and she was a fantastic partner in clarifying my next career steps. Her blend of clarity and constructive challenge helped turn future thinking into action.',
      image: `${BASE}/aldo-barrios.jpg`,
      alt: 'Retrato de Aldo Barrios',
      lang: 'en',
    },
    {
      _id: 'ovidio-uribe',
      author: 'Ovidio Uribe',
      role: 'Sales Director | Trade Marketing | Operations Director',
      programLabel: 'Plenitud Profesional',
      quote: 'Gracias a su acompañamiento, recuperé la claridad, la confianza y la energía para reenfocar mis objetivos, fortalecer mis capacidades y reconectar con mi propósito.',
      image: `${BASE}/ovidio-urbe.jpg`, // el archivo se llama «urbe»; el apellido correcto es Uribe
      alt: 'Retrato de Ovidio Uribe',
      lang: 'es',
    },
  ],
};
