# Vista previa de sincronización · claudia-sanchez

Generada localmente el 2026-10-27 con `scripts/cms-sync-preview.mjs` (modo **owner**). No modifica Supabase.

## Resumen

| | Cantidad |
|---|---|
| Páginas nuevas / existentes | 2 / 8 |
| Secciones nuevas / existentes | 14 / 41 |
| Campos que se crearán en secciones y globales existentes | 55 |
| Campos existentes iguales al local | 101 |
| Campos existentes con valor distinto (la sync **no** los cambia; etapa 4) | 56 |
| Conflictos | 0 |
| Claves remotas fuera del esquema | 4 |

## Páginas

| Clave | Ruta | Estado | Detalle |
|---|---|---|---|
| inicio | / | existe | sin cambios |
| personas | /personas | existe | name: «Para personas» → «Personas» |
| empresas | /empresas | existe | name: «Para empresas» → «Empresas» |
| contacto | /contacto | existe | sin cambios |
| gracias | /gracias | existe | sin cambios |
| diseno-de-carrera | /diseno-de-carrera | NUEVA |  |
| articulos | /articulos | existe | sin cambios |
| articulo | /articulos/:slug | existe | sin cambios |
| 404 | /404 | existe | sin cambios |
| comunidad-y-experiencias | /comunidad-y-experiencias | NUEVA |  |

## Secciones

### Inicio · `/`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| hero | existe | — | `eyebrow`, `paragraph1`, `image`, `alt` | fuera del esquema (se conservan, no se editan): `paragraph2`; dejan de mostrarse en el CMS: `paragraph2` |
| sobre-mi | existe | `experienceHeading`, `metricValue`, `metricSuffix`, `metricLabelMobile`, `metricLabel`, `primaryLogo`, `primaryLogoAlt`, `secondaryLogo`, `secondaryLogoAlt`, `roleLine`, `regionLine`, `regionLineDesktop` | `paragraph1` | — |
| servicios | existe | `eyebrow`, `cardLinkLabel`, `closingTitle`, `closingText` | `title`, `items[]` | — |
| enfoque | existe | `eyebrow`, `steps` | `title`, `paragraph1`, `paragraph2`, `highlight` | fuera del esquema (se conservan, no se editan): `paragraph3`, `paragraph4`; dejan de mostrarse en el CMS: `paragraph3`, `paragraph4` |
| testimonios | existe | `eyebrow`, `closingEyebrow`, `closingTitle`, `closingDescription`, `closingLink` | `items[]` | ítems remotos sin `sourceLabel`, `linkedinUrl` (React usa su valor por defecto) |
| articulos | existe | `eyebrow` | — | — |
| contacto | existe | `eyebrow`, `image` | — | — |
| seo | existe | — | `title`, `description` | — |

### Personas · `/personas`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| hero | existe | — | — | — |
| situaciones | existe | — | `items[]` | — |
| servicios | existe | `programLabel` | `items[]` | — |
| enfoque | existe | `eyebrow`, `step1Title`, `step2Title`, `step3Title` | `paragraph4` | — |
| testimonios | existe | `eyebrow` | `items[]` | ítems remotos sin `sourceLabel`, `linkedinUrl` (React usa su valor por defecto) |
| contacto | existe | `eyebrow` | — | — |
| seo | existe | — | `title` | — |

### Empresas · `/empresas`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| hero | existe | — | `eyebrow`, `title`, `paragraph1`, `paragraph2`, `cta` | — |
| desafios | existe | — | `title`, `paragraph1`, `items[]` | — |
| servicios | existe | `eyebrow`, `includedHeading` | `title`, `items[]` | ítems remotos sin `tag` (React usa su valor por defecto) |
| experiencia | existe | — | — | — |
| proceso | existe | `eyebrow` | — | — |
| testimonios | existe | `eyebrow` | `title`, `paragraph1`, `items[]` | ítems remotos sin `note`, `lang`, `sourceLabel`, `linkedinUrl`, `initials` (React usa su valor por defecto) |
| contacto | existe | — | `title`, `paragraph1`, `cta` | fuera del esquema (se conservan, no se editan): `paragraph2`; dejan de mostrarse en el CMS: `paragraph2` |
| seo | existe | — | `title`, `description` | — |

### Contacto · `/contacto`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| intro | existe | `eyebrow` | — | — |
| formulario | existe | — | `pending` | — |
| contacto-directo | existe | `emailChannelLabel`, `email`, `whatsapp` | `paragraph1`, `linkedin` | — |
| seo | existe | — | `title`, `description` | — |

### Gracias · `/gracias`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| neutral | existe | — | `paragraph1`, `cta` | — |
| confirmacion | existe | — | `signature` | — |
| proximos-pasos | existe | — | — | — |
| volver | existe | — | — | — |
| seo | existe | — | `title` | — |

### Diseño de Carrera · `/diseno-de-carrera`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| hero | NUEVA | toda la sección (8 campos) | — | se crea con `initialContent` |
| situations | NUEVA | toda la sección (6 campos) | — | se crea con `initialContent` |
| career-testimonials | NUEVA | toda la sección (6 campos) | — | se crea con `initialContent` |
| approach | NUEVA | toda la sección (4 campos) | — | se crea con `initialContent` |
| life | NUEVA | toda la sección (6 campos) | — | se crea con `initialContent` |
| about | NUEVA | toda la sección (6 campos) | — | se crea con `initialContent` |
| closing | NUEVA | toda la sección (4 campos) | — | se crea con `initialContent` |
| site-header | NUEVA | toda la sección (9 campos) | — | se crea con `initialContent` |
| site-footer | NUEVA | toda la sección (13 campos) | — | se crea con `initialContent` |
| seo | NUEVA | toda la sección (2 campos) | — | se crea con `initialContent` |

### Artículos · `/articulos`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| intro | existe | — | — | — |
| listado | existe | `loading`, `error`, `countTemplate`, `moreLabel`, `lessLabel` | `empty` | — |
| seo | existe | — | `title` | — |

### Artículo · `/articulos/:slug`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| encabezado | existe | `backLabel` | — | — |
| contenido | existe | `loading`, `error`, `missingTitle` | `unavailable` | — |
| pie-articulo | existe | `sourceLabel`, `relatedTitle` | `signature` | — |
| seo | existe | — | `title` | — |

### Página no encontrada · `/404`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| intro | existe | — | — | — |
| seo | existe | — | `title` | — |

### Comunidad y Experiencias · `/comunidad-y-experiencias`

| Sección | Estado | Campos nuevos (se crean con el valor local) | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| hero | NUEVA | toda la sección (5 campos) | — | se crea con `initialContent` |
| experiencias | NUEVA | toda la sección (5 campos) | — | se crea con `initialContent` |
| contacto | NUEVA | toda la sección (3 campos) | — | se crea con `initialContent` |
| seo | NUEVA | toda la sección (2 campos) | — | se crea con `initialContent` |

## Globales

| Grupo | Estado | Campos nuevos | Conservan valor remoto distinto | Observaciones |
|---|---|---|---|---|
| institutional-navbar | existe | `community` | `brand`, `people`, `business` | — |
| institutional-footer | existe | `menuLabel`, `rightsText` | `brand` | — |

## Conflictos

Ninguno.

## Valores que se conservan distintos del local (para la etapa 4)

- / › hero.eyebrow: «Claudia Sanchez Urencio» (local «Claudia Sánchez Urencio»)
- / › hero.paragraph1: «Acompaño a líderes, ejecutivos y organizaciones en momentos de desa…» (local «Acompaño a líderes, ejecutivos y organizaciones a reconocer nuevas …»)
- / › hero.image: «/assets/claudia-sanchez/claudia-hero.png» (local «/assets/claudia-sanchez/claudia-bg-hero.png»)
- / › hero.alt: «Claudia Sanchez Urencio» (local «Claudia Sánchez Urencio»)
- / › sobre-mi.paragraph1: «Soy Claudia Sanchez Urencio, coach ejecutiva y especialista en desa…» (local «Soy Claudia Sánchez Urencio, coach ejecutiva y especialista en desa…»)
- / › servicios.title: «Dos formas de acompañar el desarrollo y la transformación.» (local «Tres formas de construir la siguiente etapa con estrategia.»)
- / › servicios.items[]: remoto item-1, item-2 · local personas, empresas, comunidad
- / › enfoque.title: «Comprender el contexto. Encontrar claridad. Transformarla en acción.» (local «Anticipar. Diseñar. Ejecutar.»)
- / › enfoque.paragraph1: «Cada persona, equipo y organización tiene una historia, desafíos y …» (local «Career Longevity parte de una idea sencilla: las decisiones importa…»)
- / › enfoque.paragraph2: «Por eso, mi enfoque comienza por escuchar y comprender el contexto …» (local «Trabajamos con claridad, escenarios de futuro y un ecosistema de es…»)
- / › enfoque.highlight: «Porque el desarrollo y la transformación requieren algo más que bue…» (local «No se trata de improvisar el siguiente movimiento, sino de preparar…»)
- / › testimonios.items[]: remoto item-1, item-2, item-3 · local item-1, item-2, item-3 · sin sourceLabel, linkedinUrl
- / › seo.title: «Inicio | Claudia Sanchez Urencio» (local «Career Longevity | Claudia Sánchez Urencio»)
- / › seo.description: «Acompaño a líderes, ejecutivos y organizaciones en momentos de desa…» (local «Estrategia de carrera para líderes senior que quieren anticipar y d…»)
- /personas › situaciones.items[]: remoto item-1, item-2, item-3, item-4 · local item-1, item-2, item-3, item-4
- /personas › servicios.items[]: remoto item-1, item-2, item-3 · local item-3, item-2, item-1
- /personas › enfoque.paragraph4: «El objetivo no es darte respuestas predeterminadas, sino ayudarte a…» (local «Transformamos tus reflexiones en decisiones y acciones concretas, p…»)
- /personas › testimonios.items[]: remoto item-1, item-2, item-3 · local item-1, item-2, item-3 · sin sourceLabel, linkedinUrl
- /personas › seo.title: «Para personas | Claudia Sanchez Urencio» (local «Para personas | Claudia Sánchez Urencio»)
- /empresas › hero.eyebrow: «Para empresas» (local «Empresas»)
- /empresas › hero.title: «El desarrollo de tus líderes impulsa la evolución de tu organización.» (local «Cuidar a las personas también protege la continuidad de la organiza…»)
- /empresas › hero.paragraph1: «Acompaño a empresas y equipos de liderazgo a fortalecer sus capacid…» (local «Acompaño a equipos y líderes senior durante reorganizaciones, cambi…»)
- /empresas › hero.paragraph2: «Combino experiencia corporativa, coaching ejecutivo y una mirada es…» (local «Intervenciones claras, confidenciales y alineadas con el contexto d…»)
- /empresas › hero.cta: «{"href":"#servicios","label":"Explora los servicios"}» (local «{"label":"Explora las soluciones","href":"#servicios"}»)
- /empresas › desafios.title: «Los desafíos del negocio también son desafíos de liderazgo.» (local «Momentos que requieren una intervención con método.»)
- /empresas › desafios.paragraph1: «Las organizaciones evolucionan constantemente. Nuevas responsabilid…» (local «La fricción entre equipos y la salida de un líder senior afectan re…»)
- /empresas › desafios.items[]: remoto item-1, item-2, item-3, item-4 · local friccion, salida
- /empresas › servicios.title: «Soluciones de desarrollo adaptadas a tu organización» (local «Soluciones para equipos y transiciones ejecutivas»)
- /empresas › servicios.items[]: remoto item-1, item-2, item-3 · local equipos-culturas, executive-longevity · sin tag
- /empresas › testimonios.title: «Experiencias de liderazgo y transformación» (local «Experiencias de quienes han trabajado conmigo»)
- /empresas › testimonios.paragraph1: «Conoce algunas experiencias de profesionales que han trabajado conm…» (local «Conocé cómo el acompañamiento a líderes y equipos se traduce en nue…»)
- /empresas › testimonios.items[]: remoto item-1, item-2, item-3 · local ana-cristina, pedro-fondevila, ricardo-schmidt · sin note, lang, sourceLabel, linkedinUrl, initials
- /empresas › contacto.title: «Hablemos de los desafíos de tu organización.» (local «Diseñemos una intervención acorde con tu organización.»)
- /empresas › contacto.paragraph1: «Si buscas fortalecer el liderazgo, desarrollar a tus equipos o acom…» (local «Comparte el contexto y el momento que necesitan acompañar.»)
- /empresas › contacto.cta: «{"href":"/contacto?tipo=empresa","label":"Conversemos"}» (local «{"label":"Solicitar información","href":"/contacto"}»)
- /empresas › seo.title: «Para empresas | Claudia Sanchez Urencio» (local «Soluciones para empresas | Claudia Sánchez Urencio»)
- /empresas › seo.description: «Acompaño a empresas y equipos de liderazgo a fortalecer sus capacid…» (local «Equipos y Culturas Fascinantes y Executive Longevity Program para o…»)
- /contacto › formulario.pending: «El formulario todavía no está operativo. Puedes contactarme a travé…» (local «El envío todavía no está disponible. Tus datos se conservan; mientr…»)
- /contacto › contacto-directo.paragraph1: «También puedes contactarme por correo electrónico.» (local «También puedes contactarme por correo electrónico, WhatsApp o Linke…»)
- /contacto › contacto-directo.linkedin: «{"href":"https://www.linkedin.com/in/careertransitioncoachclau/","l…» (local «{"label":"LinkedIn","href":"https://www.linkedin.com/in/careertrans…»)
- /contacto › seo.title: «Contacto | Claudia Sanchez Urencio» (local «Contacto | Claudia Sánchez Urencio»)
- /contacto › seo.description: «Cada persona y cada organización enfrenta desafíos diferentes. Me g…» (local «Contacta a Claudia Sánchez Urencio por formulario, correo electróni…»)
- /gracias › neutral.paragraph1: «Esta página aparece después de completar una reserva. Si todavía no…» (local «Esta página aparece después de completar una reserva. Si todavía no…»)
- /gracias › neutral.cta: «{"href":"/disena-tu-futuro","label":"Volver al programa"}» (local «{"label":"Volver a Diseño de Carrera","href":"/diseno-de-carrera"}»)
- /gracias › confirmacion.signature: «Claudia Sanchez Urencio» (local «Claudia Sánchez Urencio»)
- /gracias › seo.title: «Gracias | Claudia Sanchez Urencio» (local «Gracias | Claudia Sánchez Urencio»)
- /articulos › listado.empty: «Los artículos estarán disponibles próximamente.» (local «No hay artículos publicados por el momento.»)
- /articulos › seo.title: «Artículos | Claudia Sanchez Urencio» (local «Artículos | Claudia Sánchez Urencio»)
- /articulos/:slug › contenido.unavailable: «Este artículo todavía no está disponible.» (local «El artículo que buscás no está publicado o no existe.»)
- /articulos/:slug › pie-articulo.signature: «Por Claudia Sanchez Urencio» (local «Por Claudia Sánchez Urencio»)
- /articulos/:slug › seo.title: «Artículo | Claudia Sanchez Urencio» (local «Artículo | Claudia Sánchez Urencio»)
- /404 › seo.title: «Página no encontrada | Claudia Sanchez Urencio» (local «Página no encontrada | Claudia Sánchez Urencio»)
- GLOBAL institutional-navbar.brand: «{"href":"/","label":"Claudia Sanchez Urencio"}» (local «{"label":"Claudia Sánchez Urencio","href":"/"}»)
- GLOBAL institutional-navbar.people: «{"href":"/personas","label":"Para personas"}» (local «{"label":"Personas","href":"/personas"}»)
- GLOBAL institutional-navbar.business: «{"href":"/empresas","label":"Para empresas"}» (local «{"label":"Empresas","href":"/empresas"}»)
- GLOBAL institutional-footer.brand: «Claudia Sanchez Urencio» (local «Claudia Sánchez Urencio»)

## Obsoletos (no se tocan)

- Página `carrera` (/disena-tu-futuro): no está en el manifiesto; la sync no la toca
- Página `newsletter` (/newsletter): no está en el manifiesto; la sync no la toca
- / › hero: paragraph2
- / › enfoque: paragraph3, paragraph4
- /empresas › contacto: paragraph2
- Sección / › navbar: no está en el manifiesto; la sync no la toca
- Sección / › footer: no está en el manifiesto; la sync no la toca
- Sección /disena-tu-futuro › hero: no está en el manifiesto; la sync no la toca
- Sección /disena-tu-futuro › situations: no está en el manifiesto; la sync no la toca
- Sección /disena-tu-futuro › testimonials: no está en el manifiesto; la sync no la toca
- Sección /disena-tu-futuro › approach: no está en el manifiesto; la sync no la toca
- Sección /disena-tu-futuro › life: no está en el manifiesto; la sync no la toca
- Sección /disena-tu-futuro › about: no está en el manifiesto; la sync no la toca
- Sección /disena-tu-futuro › closing: no está en el manifiesto; la sync no la toca
- Sección /disena-tu-futuro › site-header: no está en el manifiesto; la sync no la toca
- Sección /disena-tu-futuro › site-footer: no está en el manifiesto; la sync no la toca
