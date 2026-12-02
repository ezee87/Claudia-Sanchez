// Reparaciones aprobadas de slugs truncados (Etapa 2B.4).
// Deben mantenerse sincronizadas con vercel.json y docs/sql/10-etapa2b4-aplicar-metadatos-slugs.sql.
export const ARTICLE_SLUG_REDIRECTS = Object.freeze({
  'liminalidad-el-espacio-que-nadie-te-enseno-a-cruzar-en-una-transicion-de-ca': 'liminalidad-transicion-de-carrera',
  'el-mapa-que-nadie-nos-dio-como-se-construye-una-carrera-fuera-del-organigra': 'carrera-fuera-del-organigrama',
  'de-sprint-a-maraton-tu-carrera-necesita-otro-mapa-ya-no-de-ciclos-sino-de-c': 'carrera-largo-plazo-cuatro-cuartos',
  'el-costo-silencioso-de-aguantar-todo-el-burnout-que-solo-les-pasa-a-los-que': 'burnout-alto-desempeno-costo-de-aguantar',
  'gate-1-de-tu-carrera-el-lanzamiento-importante-empieza-antes-de-salir-al-me': 'gate-1-antes-de-salir-al-mercado-laboral',
  'como-saber-si-la-cultura-de-una-empresa-es-para-ti-la-clave-esta-en-la-info': 'como-evaluar-cultura-empresa-antes-de-aceptar',
});

export const redirectedArticleSlug = slug => Object.hasOwn(ARTICLE_SLUG_REDIRECTS, slug) ? ARTICLE_SLUG_REDIRECTS[slug] : null;

// Durante la transición el CMS público puede conservar la dirección anterior.
export const previousArticleSlug = slug => Object.keys(ARTICLE_SLUG_REDIRECTS)
  .find(previous => ARTICLE_SLUG_REDIRECTS[previous] === slug);
