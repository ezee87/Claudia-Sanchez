# Etapa 4 · Inventario de diferencias de contenido · claudia-sanchez

Generado localmente el 2026-10-28 con `scripts/cms-content-plan.mjs` (modo **owner**, respaldo leído el 2026-10-28T01:09:55.684257+00:00). Fuente de verdad: `initialContent` del manifiesto (= fallbacks de React). No modifica Supabase.

| | Cantidad |
|---|---|
| Campos que ya coinciden (**no se tocan**) | 235 |
| Campos a actualizar | 48 |
| Colecciones a reemplazar | 8 |
| Campos a crear | 0 |
| Secciones/globales que cambian | 31 |
| Claves remotas fuera del esquema y no aprobadas (se quitan) | 4 |

## Cambios propuestos

| Página | Sección | Campo | Valor actual en Supabase | Valor local aprobado | Acción |
|---|---|---|---|---|---|
| Inicio `/` | hero | `eyebrow` | Claudia Sanchez Urencio | Claudia Sánchez Urencio | actualizar |
| Inicio `/` | hero | `paragraph1` | Acompaño a líderes, ejecutivos y organizaciones en momentos de desarrollo, transformación… | Acompaño a líderes, ejecutivos y organizaciones a reconocer nuevas posibilidades, tomar m… | actualizar |
| Inicio `/` | hero | `image` | /assets/claudia-sanchez/claudia-hero.png | /assets/claudia-sanchez/claudia-bg-hero.png | actualizar |
| Inicio `/` | hero | `alt` | Claudia Sanchez Urencio | Claudia Sánchez Urencio | actualizar |
| Inicio `/` | hero | `paragraph2` | Combino más de 20 años de experiencia corporativa con una mirada estratégica y humana par… | — | quitar (fuera del esquema, no aprobado) |
| Inicio `/` | sobre-mi | `paragraph1` | Soy Claudia Sanchez Urencio, coach ejecutiva y especialista en desarrollo de liderazgo y … | Soy Claudia Sánchez Urencio, coach ejecutiva y especialista en desarrollo de liderazgo y … | actualizar |
| Inicio `/` | servicios | `title` | Dos formas de acompañar el desarrollo y la transformación. | Tres formas de construir la siguiente etapa con estrategia. | actualizar |
| Inicio `/` | servicios | `items` | item-1=Construir una carrera con d…, item-2=Fortalecer el liderazgo y a… | personas=Decisiones de carrera con p…, empresas=Continuidad, liderazgo y eq…, comunidad=Perspectiva compartida para… | reemplazar colección |
| Inicio `/` | enfoque | `title` | Comprender el contexto. Encontrar claridad. Transformarla en acción. | Anticipar. Diseñar. Ejecutar. | actualizar |
| Inicio `/` | enfoque | `paragraph1` | Cada persona, equipo y organización tiene una historia, desafíos y objetivos diferentes. | Career Longevity parte de una idea sencilla: las decisiones importantes de carrera no deb… | actualizar |
| Inicio `/` | enfoque | `paragraph2` | Por eso, mi enfoque comienza por escuchar y comprender el contexto antes de proponer solu… | Trabajamos con claridad, escenarios de futuro y un ecosistema de especialistas para const… | actualizar |
| Inicio `/` | enfoque | `highlight` | Porque el desarrollo y la transformación requieren algo más que buenas ideas: necesitan c… | No se trata de improvisar el siguiente movimiento, sino de prepararlo con perspectiva y m… | actualizar |
| Inicio `/` | enfoque | `paragraph3` | Combino una mirada sistémica con experiencia corporativa y herramientas de coaching para … | — | quitar (fuera del esquema, no aprobado) |
| Inicio `/` | enfoque | `paragraph4` | Creo en un acompañamiento cercano, que desafía cuando es necesario y que permite a las pe… | — | quitar (fuera del esquema, no aprobado) |
| Inicio `/` | testimonios | `items` | item-1=Lucía López Sarre, item-2=Fabián Fuentes, item-3=Pedro Fondevila | item-1=Aldo Barrios, item-2=Dulce Cano, item-3=Eduardo Díaz Cortazar | reemplazar colección |
| Inicio `/` | seo | `title` | Inicio \| Claudia Sanchez Urencio | Career Longevity \| Claudia Sánchez Urencio | actualizar |
| Inicio `/` | seo | `description` | Acompaño a líderes, ejecutivos y organizaciones en momentos de desarrollo, transformación… | Estrategia de carrera para líderes senior que quieren anticipar y diseñar su siguiente et… | actualizar |
| Personas `/personas` | situaciones | `items` | item-1=Estás considerando un cambi…, item-2=Quieres fortalecer tu lider…, item-3=Necesitas claridad para tom…, item-4=Estás pensando en tu siguie… | item-1=Estás considerando un cambi…, item-2=Quieres fortalecer tu lider…, item-3=Necesitas claridad para tom…, item-4=Estás pensando en tu siguie… | reemplazar colección |
| Personas `/personas` | servicios | `items` | item-1=Coaching ejecutivo y desarr…, item-2=Transición y estrategia de …, item-3=Diseña tu futuro | item-3=Diseño de Carrera, item-2=Transición de Carrera, item-1=Next Level Leader | reemplazar colección (cambia el orden) |
| Personas `/personas` | enfoque | `paragraph4` | El objetivo no es darte respuestas predeterminadas, sino ayudarte a tomar decisiones más … | Transformamos tus reflexiones en decisiones y acciones concretas, para que avances con ma… | actualizar |
| Personas `/personas` | testimonios | `items` | item-1=Santiago Porrero, item-2=Ovidio Uribe, item-3=Alejandra García Ruiz | item-1=Manuel Mirabent, item-2=Ovidio Uribe, item-3=Eduardo Díaz Cortazar | reemplazar colección |
| Personas `/personas` | seo | `title` | Para personas \| Claudia Sanchez Urencio | Para personas \| Claudia Sánchez Urencio | actualizar |
| Empresas `/empresas` | hero | `eyebrow` | Para empresas | Empresas | actualizar |
| Empresas `/empresas` | hero | `title` | El desarrollo de tus líderes impulsa la evolución de tu organización. | Cuidar a las personas también protege la continuidad de la organización. | actualizar |
| Empresas `/empresas` | hero | `paragraph1` | Acompaño a empresas y equipos de liderazgo a fortalecer sus capacidades, afrontar proceso… | Acompaño a equipos y líderes senior durante reorganizaciones, cambios de liderazgo y tran… | actualizar |
| Empresas `/empresas` | hero | `paragraph2` | Combino experiencia corporativa, coaching ejecutivo y una mirada estratégica de las perso… | Intervenciones claras, confidenciales y alineadas con el contexto de la organización. | actualizar |
| Empresas `/empresas` | hero | `cta` | {"href":"#servicios","label":"Explora los servicios"} | {"href":"#servicios","label":"Explora las soluciones"} | actualizar |
| Empresas `/empresas` | desafios | `title` | Los desafíos del negocio también son desafíos de liderazgo. | Momentos que requieren una intervención con método. | actualizar |
| Empresas `/empresas` | desafios | `paragraph1` | Las organizaciones evolucionan constantemente. Nuevas responsabilidades, cambios de direc… | La fricción entre equipos y la salida de un líder senior afectan relaciones, conocimiento… | actualizar |
| Empresas `/empresas` | desafios | `items` | item-1=Desarrollar líderes para nu…, item-2=Mejorar la colaboración y e…, item-3=Acompañar procesos de trans…, item-4=Gestionar transiciones prof… | friccion=Reorganizaciones y cambios …, salida=Salida, retiro o transición… | reemplazar colección |
| Empresas `/empresas` | servicios | `title` | Soluciones de desarrollo adaptadas a tu organización | Soluciones para equipos y transiciones ejecutivas | actualizar |
| Empresas `/empresas` | servicios | `items` | item-1=Coaching ejecutivo para líd…, item-2=Desarrollo de equipos y lid…, item-3=Acompañamiento en procesos … | equipos-culturas=Equipos y Culturas Fascinan…, executive-longevity=Executive Longevity Program | reemplazar colección |
| Empresas `/empresas` | testimonios | `title` | Experiencias de liderazgo y transformación | Experiencias de quienes han trabajado conmigo | actualizar |
| Empresas `/empresas` | testimonios | `paragraph1` | Conoce algunas experiencias de profesionales que han trabajado conmigo en el desarrollo d… | Conocé cómo el acompañamiento a líderes y equipos se traduce en nuevas perspectivas, desa… | actualizar |
| Empresas `/empresas` | testimonios | `items` | item-1=Pedro Fondevila, item-2=Ana Cristina del Ángel Nájera, item-3=Ricardo Schmidt | item-2=Ana Cristina del Ángel Nájera, item-1=Pedro Fondevila, item-3=Ricardo Schmidt | reemplazar colección (cambia el orden) |
| Empresas `/empresas` | contacto | `title` | Hablemos de los desafíos de tu organización. | Diseñemos una intervención acorde con tu organización. | actualizar |
| Empresas `/empresas` | contacto | `paragraph1` | Si buscas fortalecer el liderazgo, desarrollar a tus equipos o acompañar un proceso de tr… | Comparte el contexto y el momento que necesitan acompañar. | actualizar |
| Empresas `/empresas` | contacto | `cta` | {"href":"/contacto?tipo=empresa","label":"Conversemos"} | {"href":"/contacto","label":"Solicitar información"} | actualizar |
| Empresas `/empresas` | contacto | `paragraph2` | Conversemos sobre los objetivos que quieres alcanzar y exploremos cómo puedo ayudarte. | — | quitar (fuera del esquema, no aprobado) |
| Empresas `/empresas` | seo | `title` | Para empresas \| Claudia Sanchez Urencio | Soluciones para empresas \| Claudia Sánchez Urencio | actualizar |
| Empresas `/empresas` | seo | `description` | Acompaño a empresas y equipos de liderazgo a fortalecer sus capacidades, afrontar proceso… | Equipos y Culturas Fascinantes y Executive Longevity Program para organizaciones y lídere… | actualizar |
| Contacto `/contacto` | formulario | `pending` | El formulario todavía no está operativo. Puedes contactarme a través de LinkedIn. | El envío todavía no está disponible. Tus datos se conservan; mientras tanto puedes escrib… | actualizar |
| Contacto `/contacto` | contacto-directo | `paragraph1` | También puedes contactarme por correo electrónico. | También puedes contactarme por correo electrónico, WhatsApp o LinkedIn. | actualizar |
| Contacto `/contacto` | contacto-directo | `linkedin` | {"href":"https://www.linkedin.com/in/careertransitioncoachclau/","label":"Claudia Sanchez… | {"href":"https://www.linkedin.com/in/careertransitioncoachclau/","label":"LinkedIn"} | actualizar |
| Contacto `/contacto` | seo | `title` | Contacto \| Claudia Sanchez Urencio | Contacto \| Claudia Sánchez Urencio | actualizar |
| Contacto `/contacto` | seo | `description` | Cada persona y cada organización enfrenta desafíos diferentes. Me gustaría conocer tu sit… | Contacta a Claudia Sánchez Urencio por formulario, correo electrónico o WhatsApp. | actualizar |
| Gracias `/gracias` | neutral | `paragraph1` | Esta página aparece después de completar una reserva. Si todavía no has agendado una conv… | Esta página aparece después de completar una reserva. Si todavía no has agendado, puedes … | actualizar |
| Gracias `/gracias` | neutral | `cta` | {"href":"/disena-tu-futuro","label":"Volver al programa"} | {"href":"/diseno-de-carrera","label":"Volver a Diseño de Carrera"} | actualizar |
| Gracias `/gracias` | confirmacion | `signature` | Claudia Sanchez Urencio | Claudia Sánchez Urencio | actualizar |
| Gracias `/gracias` | seo | `title` | Gracias \| Claudia Sanchez Urencio | Gracias \| Claudia Sánchez Urencio | actualizar |
| Artículos `/articulos` | listado | `empty` | Los artículos estarán disponibles próximamente. | No hay artículos publicados por el momento. | actualizar |
| Artículos `/articulos` | seo | `title` | Artículos \| Claudia Sanchez Urencio | Artículos \| Claudia Sánchez Urencio | actualizar |
| Artículo `/articulos/:slug` | contenido | `unavailable` | Este artículo todavía no está disponible. | El artículo que buscás no está publicado o no existe. | actualizar |
| Artículo `/articulos/:slug` | pie-articulo | `signature` | Por Claudia Sanchez Urencio | Por Claudia Sánchez Urencio | actualizar |
| Artículo `/articulos/:slug` | seo | `title` | Artículo \| Claudia Sanchez Urencio | Artículo \| Claudia Sánchez Urencio | actualizar |
| Página no encontrada `/404` | seo | `title` | Página no encontrada \| Claudia Sanchez Urencio | Página no encontrada \| Claudia Sánchez Urencio | actualizar |
| Global `GLOBAL` | institutional-navbar | `brand` | {"href":"/","label":"Claudia Sanchez Urencio"} | {"href":"/","label":"Claudia Sánchez Urencio"} | actualizar |
| Global `GLOBAL` | institutional-navbar | `people` | {"href":"/personas","label":"Para personas"} | {"href":"/personas","label":"Personas"} | actualizar |
| Global `GLOBAL` | institutional-navbar | `business` | {"href":"/empresas","label":"Para empresas"} | {"href":"/empresas","label":"Empresas"} | actualizar |
| Global `GLOBAL` | institutional-footer | `brand` | Claudia Sanchez Urencio | Claudia Sánchez Urencio | actualizar |

## Colecciones: detalle por ítem

### Inicio · `/` › servicios.items

Remoto: item-1=Construir una carrera con d…, item-2=Fortalecer el liderazgo y a… → Final: personas=Decisiones de carrera con p…, empresas=Continuidad, liderazgo y eq…, comunidad=Perspectiva compartida para…

| Posición final | Operación | _id final | Elemento | Detalle |
|---|---|---|---|---|
| 1 | alta | `personas` | Decisiones de carrera con perspectiva de largo plazo. | ítem local nuevo |
| 2 | alta | `empresas` | Continuidad, liderazgo y equipos que avanzan. | ítem local nuevo |
| 3 | alta | `comunidad` | Perspectiva compartida para decisiones relevantes. | ítem local nuevo |
| — | baja | `item-1` | Construir una carrera con dirección, propósito y nuevas posibilidades. | no forma parte del contenido aprobado |
| — | baja | `item-2` | Fortalecer el liderazgo y acompañar el cambio organizacional. | no forma parte del contenido aprobado |

### Inicio · `/` › testimonios.items

Remoto: item-1=Lucía López Sarre, item-2=Fabián Fuentes, item-3=Pedro Fondevila → Final: item-1=Aldo Barrios, item-2=Dulce Cano, item-3=Eduardo Díaz Cortazar

| Posición final | Operación | _id final | Elemento | Detalle |
|---|---|---|---|---|
| 1 | alta | `item-1` | Aldo Barrios | ítem local nuevo; reutiliza el _id de un ítem remoto distinto (sustitución) |
| 2 | alta | `item-2` | Dulce Cano | ítem local nuevo; reutiliza el _id de un ítem remoto distinto (sustitución) |
| 3 | alta | `item-3` | Eduardo Díaz Cortazar | ítem local nuevo; reutiliza el _id de un ítem remoto distinto (sustitución) |
| — | baja | `item-1` | Lucía López Sarre | no forma parte del contenido aprobado; su _id lo pasa a usar el ítem local nuevo |
| — | baja | `item-2` | Fabián Fuentes | no forma parte del contenido aprobado; su _id lo pasa a usar el ítem local nuevo |
| — | baja | `item-3` | Pedro Fondevila | no forma parte del contenido aprobado; su _id lo pasa a usar el ítem local nuevo |

### Personas · `/personas` › situaciones.items

Remoto: item-1=Estás considerando un cambi…, item-2=Quieres fortalecer tu lider…, item-3=Necesitas claridad para tom…, item-4=Estás pensando en tu siguie… → Final: item-1=Estás considerando un cambi…, item-2=Quieres fortalecer tu lider…, item-3=Necesitas claridad para tom…, item-4=Estás pensando en tu siguie…

| Posición final | Operación | _id final | Elemento | Detalle |
|---|---|---|---|---|
| 1 | modificación | `item-1` | Estás considerando un cambio profesional | mismo _id · campos: `description` |
| 2 | modificación | `item-2` | Quieres fortalecer tu liderazgo | mismo _id · campos: `description` |
| 3 | modificación | `item-3` | Necesitas claridad para tomar decisiones | mismo _id · campos: `description` |
| 4 | modificación | `item-4` | Estás pensando en tu siguiente etapa | mismo _id · campos: `description` |

### Personas · `/personas` › servicios.items

Remoto: item-1=Coaching ejecutivo y desarr…, item-2=Transición y estrategia de …, item-3=Diseña tu futuro → Final: item-3=Diseño de Carrera, item-2=Transición de Carrera, item-1=Next Level Leader · **cambia el orden**

| Posición final | Operación | _id final | Elemento | Detalle |
|---|---|---|---|---|
| 1 | modificación | `item-3` | Diseño de Carrera | mismo _id · posición 3 → 1 · campos: `title`, `description`, `subtitle`, `label`, `href` |
| 2 | modificación | `item-2` | Transición de Carrera | mismo _id · campos: `title`, `description`, `subtitle`, `label`, `href` |
| 3 | modificación | `item-1` | Next Level Leader | mismo _id · posición 1 → 3 · campos: `title`, `description`, `subtitle`, `label`, `href` |

### Personas · `/personas` › testimonios.items

Remoto: item-1=Santiago Porrero, item-2=Ovidio Uribe, item-3=Alejandra García Ruiz → Final: item-1=Manuel Mirabent, item-2=Ovidio Uribe, item-3=Eduardo Díaz Cortazar

| Posición final | Operación | _id final | Elemento | Detalle |
|---|---|---|---|---|
| 1 | alta | `item-1` | Manuel Mirabent | ítem local nuevo; reutiliza el _id de un ítem remoto distinto (sustitución) |
| 2 | modificación | `item-2` | Ovidio Uribe | mismo _id · campos: `image`, `alt`, `sourceLabel`, `linkedinUrl` |
| 3 | alta | `item-3` | Eduardo Díaz Cortazar | ítem local nuevo; reutiliza el _id de un ítem remoto distinto (sustitución) |
| — | baja | `item-1` | Santiago Porrero | no forma parte del contenido aprobado; su _id lo pasa a usar el ítem local nuevo |
| — | baja | `item-3` | Alejandra García Ruiz | no forma parte del contenido aprobado; su _id lo pasa a usar el ítem local nuevo |

### Empresas · `/empresas` › desafios.items

Remoto: item-1=Desarrollar líderes para nu…, item-2=Mejorar la colaboración y e…, item-3=Acompañar procesos de trans…, item-4=Gestionar transiciones prof… → Final: friccion=Reorganizaciones y cambios …, salida=Salida, retiro o transición…

| Posición final | Operación | _id final | Elemento | Detalle |
|---|---|---|---|---|
| 1 | alta | `friccion` | Reorganizaciones y cambios de liderazgo | ítem local nuevo |
| 2 | alta | `salida` | Salida, retiro o transición de líderes senior | ítem local nuevo |
| — | baja | `item-1` | Desarrollar líderes para nuevos desafíos | no forma parte del contenido aprobado |
| — | baja | `item-2` | Mejorar la colaboración y el desempeño de los equipos | no forma parte del contenido aprobado |
| — | baja | `item-3` | Acompañar procesos de transformación | no forma parte del contenido aprobado |
| — | baja | `item-4` | Gestionar transiciones profesionales | no forma parte del contenido aprobado |

### Empresas · `/empresas` › servicios.items

Remoto: item-1=Coaching ejecutivo para líd…, item-2=Desarrollo de equipos y lid…, item-3=Acompañamiento en procesos … → Final: equipos-culturas=Equipos y Culturas Fascinan…, executive-longevity=Executive Longevity Program

| Posición final | Operación | _id final | Elemento | Detalle |
|---|---|---|---|---|
| 1 | alta | `equipos-culturas` | Equipos y Culturas Fascinantes | ítem local nuevo |
| 2 | alta | `executive-longevity` | Executive Longevity Program | ítem local nuevo |
| — | baja | `item-1` | Coaching ejecutivo para líderes | no forma parte del contenido aprobado |
| — | baja | `item-2` | Desarrollo de equipos y liderazgo | no forma parte del contenido aprobado |
| — | baja | `item-3` | Acompañamiento en procesos de cambio y transición | no forma parte del contenido aprobado |

### Empresas · `/empresas` › testimonios.items

Remoto: item-1=Pedro Fondevila, item-2=Ana Cristina del Ángel Nájera, item-3=Ricardo Schmidt → Final: item-2=Ana Cristina del Ángel Nájera, item-1=Pedro Fondevila, item-3=Ricardo Schmidt · **cambia el orden**

| Posición final | Operación | _id final | Elemento | Detalle |
|---|---|---|---|---|
| 1 | modificación | `item-2` | Ana Cristina del Ángel Nájera | misma persona (local `ana-cristina`) · posición 2 → 1 · campos: `role`, `quote`, `image`, `alt`, `note`, `lang`, `sourceLabel`, `linkedinUrl` |
| 2 | modificación | `item-1` | Pedro Fondevila | misma persona (local `pedro-fondevila`) · posición 1 → 2 · campos: `quote`, `image`, `alt`, `lang`, `sourceLabel`, `linkedinUrl` |
| 3 | modificación | `item-3` | Ricardo Schmidt | misma persona (local `ricardo-schmidt`) · campos: `role`, `initials`, `lang`, `sourceLabel`, `linkedinUrl` |

## Claves remotas fuera del esquema y no aprobadas (se quitan; quedan en el respaldo)

- / › hero: `paragraph2`
- / › enfoque: `paragraph3`, `paragraph4`
- /empresas › contacto: `paragraph2`

## Campos que ya coinciden (no se tocan)

- / › hero: `title`, `cta`
- / › sobre-mi: `title`, `paragraph2`, `paragraph3`, `paragraph4`, `paragraph5`, `experienceHeading`, `metricValue`, `metricSuffix`, `metricLabelMobile`, `metricLabel`, `primaryLogo`, `primaryLogoAlt`, `secondaryLogo`, `secondaryLogoAlt`, `roleLine`, `regionLine`, `regionLineDesktop`, `credentials`
- / › servicios: `eyebrow`, `cardLinkLabel`, `closingTitle`, `closingText`, `cta`
- / › enfoque: `eyebrow`, `steps`
- / › testimonios: `eyebrow`, `title`, `paragraph1`, `closingEyebrow`, `closingTitle`, `closingDescription`, `closingLink`
- / › articulos: `eyebrow`, `title`, `paragraph1`, `paragraph2`, `cta`
- / › contacto: `eyebrow`, `image`, `title`, `paragraph1`, `paragraph2`, `cta`
- /personas › hero: `title`, `paragraph1`, `paragraph2`, `eyebrow`, `cta`
- /personas › situaciones: `title`, `paragraph1`
- /personas › servicios: `title`, `programLabel`
- /personas › enfoque: `eyebrow`, `title`, `paragraph1`, `paragraph2`, `paragraph3`, `step1Title`, `step2Title`, `step3Title`
- /personas › testimonios: `eyebrow`, `title`, `paragraph1`
- /personas › contacto: `eyebrow`, `title`, `paragraph1`, `paragraph2`, `cta`
- /personas › seo: `description`
- /empresas › servicios: `eyebrow`, `includedHeading`
- /empresas › experiencia: `title`, `paragraph1`, `paragraph2`, `paragraph3`, `highlight`
- /empresas › proceso: `title`, `items`, `eyebrow`
- /empresas › testimonios: `eyebrow`
- /contacto › intro: `eyebrow`, `title`, `paragraph1`, `paragraph2`
- /contacto › formulario: `nameLabel`, `namePlaceholder`, `emailLabel`, `emailPlaceholder`, `typeLabel`, `personLabel`, `companyLabel`, `otherLabel`, `companyFieldLabel`, `companyPlaceholder`, `messageLabel`, `messagePlaceholder`, `submitLabel`, `error`, `loading`, `successTitle`, `successText`
- /contacto › contacto-directo: `title`, `emailChannelLabel`, `email`, `whatsapp`
- /gracias › neutral: `title`
- /gracias › confirmacion: `title`, `paragraph1`, `paragraph2`, `paragraph3`, `highlight`, `paragraph4`
- /gracias › proximos-pasos: `items`
- /gracias › volver: `cta`
- /gracias › seo: `description`
- /diseno-de-carrera › hero: `eyebrow`, `title`, `highlightedTitle`, `description`, `ctaLink`, `complement`, `portrait`, `portraitAlt`
- /diseno-de-carrera › situations: `eyebrow`, `title`, `intro`, `items`, `closing`, `ctaLink`
- /diseno-de-carrera › career-testimonials: `eyebrow`, `title`, `subtitle`, `closing`, `ctaLink`, `items`
- /diseno-de-carrera › approach: `eyebrow`, `title`, `intro`, `steps`
- /diseno-de-carrera › life: `title`, `intro`, `dimensions`, `closing`, `instruction`, `hubLabel`
- /diseno-de-carrera › about: `eyebrow`, `title`, `paragraphs.0`, `paragraphs.1`, `paragraphs.2`, `facts`
- /diseno-de-carrera › closing: `eyebrow`, `title`, `text`, `ctaLink`
- /diseno-de-carrera › site-header: `skipLabel`, `brandLink`, `ctaLink`, `menuEyebrow`, `menuHomeLabel`, `navLink0`, `navLink1`, `navLink2`, `navLink3`
- /diseno-de-carrera › site-footer: `brand`, `line`, `description`, `copyright`, `exploreHeading`, `connectHeading`, `homeLink`, `linkedinLink`, `calendlyLink`, `navLink0`, `navLink1`, `navLink2`, `navLink3`
- /diseno-de-carrera › seo: `title`, `description`
- /articulos › intro: `title`, `eyebrow`, `subtitle`, `paragraph1`
- /articulos › listado: `loading`, `error`, `readLabel`, `countTemplate`, `moreLabel`, `lessLabel`, `items`
- /articulos › seo: `description`
- /articulos/:slug › encabezado: `collection`, `backLabel`
- /articulos/:slug › contenido: `loading`, `error`, `missingTitle`
- /articulos/:slug › pie-articulo: `sourceLabel`, `relatedTitle`, `back`
- /articulos/:slug › seo: `description`
- /404 › intro: `eyebrow`, `title`, `paragraph1`, `cta`
- /404 › seo: `description`
- /comunidad-y-experiencias › hero: `eyebrow`, `title`, `paragraph1`, `paragraph2`, `cta`
- /comunidad-y-experiencias › experiencias: `eyebrow`, `title`, `modalitiesHeading`, `topicsHeading`, `items`
- /comunidad-y-experiencias › contacto: `title`, `paragraph1`, `cta`
- /comunidad-y-experiencias › seo: `title`, `description`
- GLOBAL › institutional-navbar: `home`, `about`, `servicesLabel`, `community`, `articles`, `contact`, `openLabel`, `closeLabel`, `skipLabel`
- GLOBAL › institutional-footer: `line`, `linkedin`, `menuLabel`, `rightsText`
