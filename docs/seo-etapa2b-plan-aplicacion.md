# Etapa 2B.1 · Plan de aplicación editorial

**Fecha:** 29 de octubre de 2026. **Estado:** propuesta, pendiente de aprobación. No se aplicó ningún cambio en el CMS, Supabase, URLs, diseño o infraestructura.

Documento de referencia: [18 fichas y análisis del conjunto](seo-etapa2b-articulos-propuestas.md). Los números de ficha se mantienen en ambos documentos.

## Resumen para decidir

Se recuperaron y analizaron los **18 artículos publicados reales** mediante la RPC pública de lectura de la integración existente. Todos tienen vacíos los campos de título SEO, descripción, extracto y alt de portada. Se leyeron los contenidos completos, se revisaron encabezados y se examinaron las tres portadas distintas y la imagen interior de la ficha 16. Los enlaces propuestos usan rutas registradas y servicios públicos consultados en el CMS.

La prioridad no se basa en tráfico supuesto: combina proximidad a servicios vigentes, claridad de la necesidad, material útil ya disponible y trabajo necesario para hacerlo preciso. No hay medición de demanda ni de canibalización. El corpus necesita diferenciar etapas de transición, convertir algunas reflexiones en herramientas prácticas, depurar afirmaciones no respaldadas y actualizar nombres comerciales.

**Discrepancia: no son ocho slugs truncados.** Hay seis: 1, 2, 3, 6, 9 y 15. Los siete slugs de 75 caracteres incluyen el de la ficha 16, que está completo. La ficha 17 también está completa (73 caracteres). No se dispone de una instantánea histórica que permita explicar el conteo anterior de ocho. La comparación actual se hizo contra el título normalizado y el cierre de las palabras, no solo contra una longitud. No se alteró ninguna URL.

Se proponen seis reparaciones de truncamiento y cuatro migraciones opcionales por claridad temática (7, 16, 17 y 18). Las otras ocho URLs se conservan. Puede aprobarse la mejora editorial sin aprobar ninguna migración.

## Inventario de los 18 artículos

Fechas originales indicadas según el valor UTC del CMS, sin convertir medianoches a otra fecha local. Los timestamps completos de publicación, creación y actualización constan en cada ficha. Los 18 se publicaron en el CMS el 2026-10-22; las fechas originales van de 2024-11-13 a 2026-10-19.

| Ficha | ID | Título real | Publicación original | Prioridad |
|---|---|---|---|---|
| 01 | `22a1f5d7-fdaf-44b8-a714-04a418783687` | Liminalidad : el espacio que nadie te enseñó a cruzar en una transición de carrera | 2026-10-19 | P1 |
| 02 | `2f4de221-f186-42e2-98d1-ffa698e255bb` | El mapa que nadie nos dio: cómo se construye una carrera fuera del organigrama | 2026-09-17 | P1 |
| 03 | `088ebc82-c543-4331-8f22-6732e0fb332a` | De sprint a maratón: tu carrera necesita otro mapa, ya no de ciclos sino de cuartos | 2026-07-20 | P1 |
| 04 | `f0716513-40dd-449a-b355-98879cecd77d` | El costo oculto que no consideras en tu transición de carrera ejecutiva | 2026-07-08 | P0 |
| 05 | `eb95c59d-b263-43df-a411-98349d052580` | Tu fecha de vencimiento en el corporativo ya existe. ¿La conoces? | 2026-06-24 | P1 |
| 06 | `25b87f08-65e0-4766-a689-ea1e111073f4` | El costo silencioso de aguantar todo: el burnout que solo les pasa a los que les va muy bien | 2026-05-12 | P0 |
| 07 | `c75c9990-93d0-4825-af60-bba01a1d7c2d` | Llevas años resolviendo todo… menos a ti. | 2026-03-16 | P1 |
| 08 | `897838ea-ad68-4269-93e2-07fc1536d389` | Una salida corporativa no es fracaso. Es transición. | 2026-02-23 | P1 |
| 09 | `3f0514df-5073-4a29-8f56-3fa7c2510889` | Gate 1 de tu carrera : El lanzamiento importante empieza antes de salir al mercado. | 2025-12-16 | P1 |
| 10 | `f50b1eae-9a8d-4361-a69b-5bfdb7b98b65` | Después de los 40: Cómo liderar la incertidumbre de tu carrera. | 2025-11-12 | P2 |
| 11 | `429e8220-5ec0-47c2-b595-328e626df5ca` | ¿Y si el siguiente paso en tu carrera fuera tu propio off-boarding? | 2025-10-15 | P2 |
| 12 | `b0a3c00e-5ba0-4867-bab7-27567582aae2` | Rediseñando la "jubilación tradicional" a partir de los 40. | 2025-07-28 | P0 |
| 13 | `242ea9d5-2429-4eb9-8147-76e9374fa7cc` | Navegando nuestra carrera: Cuando lo personal se cruza con lo profesional. | 2025-06-06 | P2 |
| 14 | `cb212fa7-64d0-4f05-b868-3be17a40c8f7` | Longevidad Consciente : Un Mapa para el futuro de nuestra carrera. | 2025-04-08 | P2 |
| 15 | `793c4c3c-d462-40b3-9a8e-6e7a92264d22` | Cómo Saber si la Cultura de una Empresa es para Ti: La Clave Está en la Información | 2025-03-04 | P1 |
| 16 | `3be0fd4e-332e-4910-a543-9d7cfd67af43` | El Clímax de la Sabiduría Femenina: Liderar en la Etapa de la Reorganización | 2025-01-17 | P0 |
| 17 | `9cde48a4-aa25-4985-880b-c0a12a8d60a6` | Redescubriendo tu Carrera a los 40+: La Clave Biológica que Nadie Te Cuenta | 2024-12-04 | P0 |
| 18 | `25b12273-fc64-40b7-ba38-506df5b60b73` | ¿En manos de quién dejarías tu carrera? | 2024-11-13 | P1 |

## Slugs actuales y recomendados

Los valores recomendados nuevos son propuestas, no destinos publicados. La ruta siempre tiene el prefijo `/articulos/`. Cada fila registra el slug anterior exacto.

| Ficha | Slug actual | Longitud | Slug recomendado | Decisión / motivo |
|---|---|---|---|---|
| 01 | `liminalidad-el-espacio-que-nadie-te-enseno-a-cruzar-en-una-transicion-de-ca` | 75 | `liminalidad-transicion-de-carrera` | Reparación: Truncado: termina en «ca», en lugar de «carrera». |
| 02 | `el-mapa-que-nadie-nos-dio-como-se-construye-una-carrera-fuera-del-organigra` | 75 | `carrera-fuera-del-corporativo` | Reparación: Truncado: «organigra» pierde el final de «organigrama». |
| 03 | `de-sprint-a-maraton-tu-carrera-necesita-otro-mapa-ya-no-de-ciclos-sino-de-c` | 75 | `diseno-carrera-largo-plazo-cuatro-cuartos` | Reparación: Truncado: final «de-c» por «de-cuartos». |
| 04 | `el-costo-oculto-que-no-consideras-en-tu-transicion-de-carrera-ejecutiva` | 71 | `el-costo-oculto-que-no-consideras-en-tu-transicion-de-carrera-ejecutiva` | Conservar: completo y sin necesidad de migración. |
| 05 | `tu-fecha-de-vencimiento-en-el-corporativo-ya-existe-la-conoces` | 62 | `tu-fecha-de-vencimiento-en-el-corporativo-ya-existe-la-conoces` | Conservar: completo y sin necesidad de migración. |
| 06 | `el-costo-silencioso-de-aguantar-todo-el-burnout-que-solo-les-pasa-a-los-que` | 75 | `agotamiento-ejecutivo-decisiones-carrera` | Reparación: Truncado: termina en «los-que» y omite «les va muy bien». |
| 07 | `llevas-anos-resolviendo-todo-menos-a-ti` | 39 | `retiro-liderazgo-consciente` | Opcional: No truncado, pero «llevas años resolviendo» no identifica el retiro. Cambio opcional por claridad temática, sujeto a aprobar migración. |
| 08 | `una-salida-corporativa-no-es-fracaso-es-transicion` | 50 | `una-salida-corporativa-no-es-fracaso-es-transicion` | Conservar: completo y sin necesidad de migración. |
| 09 | `gate-1-de-tu-carrera-el-lanzamiento-importante-empieza-antes-de-salir-al-me` | 75 | `gate-1-preparar-cambio-carrera` | Reparación: Truncado: «me» por «mercado». |
| 10 | `despues-de-los-40-como-liderar-la-incertidumbre-de-tu-carrera` | 61 | `despues-de-los-40-como-liderar-la-incertidumbre-de-tu-carrera` | Conservar: completo y sin necesidad de migración. |
| 11 | `y-si-el-siguiente-paso-en-tu-carrera-fuera-tu-propio-off-boarding` | 65 | `y-si-el-siguiente-paso-en-tu-carrera-fuera-tu-propio-off-boarding` | Conservar: completo y sin necesidad de migración. |
| 12 | `redisenando-la-jubilacion-tradicional-a-partir-de-los-40` | 56 | `redisenando-la-jubilacion-tradicional-a-partir-de-los-40` | Conservar: completo y sin necesidad de migración. |
| 13 | `navegando-nuestra-carrera-cuando-lo-personal-se-cruza-con-lo-profesional` | 72 | `navegando-nuestra-carrera-cuando-lo-personal-se-cruza-con-lo-profesional` | Conservar: completo y sin necesidad de migración. |
| 14 | `longevidad-consciente-un-mapa-para-el-futuro-de-nuestra-carrera` | 63 | `longevidad-consciente-un-mapa-para-el-futuro-de-nuestra-carrera` | Conservar: completo y sin necesidad de migración. |
| 15 | `como-saber-si-la-cultura-de-una-empresa-es-para-ti-la-clave-esta-en-la-info` | 75 | `evaluar-cultura-empresa-antes-aceptar-oferta` | Reparación: Truncado: «info» por «información». |
| 16 | `el-climax-de-la-sabiduria-femenina-liderar-en-la-etapa-de-la-reorganizacion` | 75 | `menopausia-carrera-liderazgo` | Opcional: Tiene 75 caracteres, pero NO está truncado: conserva «reorganización» completo. Cambio opcional porque el slug actual no nombra la menopausia y presupone reorganización. |
| 17 | `redescubriendo-tu-carrera-a-los-40-la-clave-biologica-que-nadie-te-cuenta` | 73 | `revisar-carrera-despues-40` | Opcional: No truncado. Cambio opcional si se aprueba retirar la promesa de «clave biológica» del enfoque editorial. |
| 18 | `en-manos-de-quien-dejarias-tu-carrera` | 37 | `como-elegir-coach-carrera` | Opcional: No truncado. El título interrogativo produce una URL poco explícita; cambio opcional por intención comercial clara. |

**Criterio de migración.** No hay evidencia aquí de tráfico, enlaces entrantes o exposición de cada URL. No atribuir una mejora de ranking al acortamiento. Aprobar expresamente cada cambio por claridad y continuidad de enlaces; conservar las URLs largas pero completas cuando el cambio no aporte una diferencia sustancial.

## Priorización editorial

### P0 · Rigor antes de amplificar

Fichas **4, 6, 12, 16 y 17**. Son prioridades de corrección editorial, no una instrucción de despublicar. Sus metadatos propuestos dependen de una reformulación coherente del cuerpo. Revisar primero cifras, afirmaciones médicas, requisitos de pensión y límites del coaching; después títulos, descripciones y CTA.

### P1 · Primera tanda por oportunidad editorial y comercial

Orden recomendado: **18 → 15 → 9 → 2 → 8 → 1 → 5 → 3 → 7**. El artículo 18 responde a la selección de ayuda; 15 acompaña una decisión concreta; 9 prepara el cambio; 2 convierte experiencia en oferta; 8 acompaña una salida efectiva. Los restantes desarrollan identidad, anticipación, planificación y una experiencia vigente. La ficha 18 requiere precisión terminológica antes de la aplicación, aunque no la revisión sanitaria de P0.

### P2 · Profundidad y diferenciación del conjunto

Orden recomendado: **14 → 10 → 11 → 13**. El 14 puede servir como introducción al conjunto, pero requiere depurar fuentes; 10 se concentra en revisión periódica; 11 en cierre de etapa; 13 conserva una función sensible y específica, sin forzar enfoque comercial.

| Ficha | Prioridad | Justificación individual |
|---|---|---|
| 01 | P1 | Concepto definido y relato propio; necesita herramienta de exploración. |
| 02 | P1 | Cuatro pasos útiles y conexión directa con opciones fuera del corporativo. |
| 03 | P1 | Conecta planificación de largo plazo con Diseño de Carrera y LIFE. |
| 04 | P0 | Revisar afirmaciones médicas, diagnóstico y alcance del coaching. |
| 05 | P1 | Preparación preventiva ligada a planificación, distinta de salida consumada. |
| 06 | P0 | Título excluyente, 70% sin fuente y umbral de autoevaluación no validado. |
| 07 | P1 | Relato de una experiencia disponible en la oferta actual; aclarar vigencia. |
| 08 | P1 | Responde a una salida ya ocurrida y enlaza con Transición de Carrera. |
| 09 | P1 | Inventario práctico previo a buscar un rol; corregir cierre temporal. |
| 10 | P2 | Separar rutina de revisión y planificación de largo plazo. |
| 11 | P2 | Tema propio de cierre de etapa; referencias y definiciones pendientes. |
| 12 | P0 | Corregir requisito de pensión generalizado y estadísticas sin fuente. |
| 13 | P2 | Preservar sensibilidad, consentimiento y alcance no terapéutico. |
| 14 | P2 | Convertir en entrada conceptual y depurar atribuciones. |
| 15 | P1 | Necesidad concreta antes de aceptar oferta; preguntas ya aprovechables. |
| 16 | P0 | Reformular neurociencia no respaldada y menopausia como destino uniforme. |
| 17 | P0 | Separar ejercicios útiles de promesas biológicas y septenios. |
| 18 | P1 | Comparación cercana a contratación; corregir credenciales y categorías. |

## Propuestas de enlaces internos

Cada fila indica ubicación, texto natural y destino **existente**. Las propuestas completas se repiten aquí para poder aplicarlas sin reconstruir el grafo. No son enlaces nuevos ya insertados. Usar las URLs actuales hasta aprobar y ejecutar migraciones. No enlazar a una ficha P0 como recomendación de rigor hasta que su contenido haya sido revisado.

| Desde ficha | Dónde incorporarlo | Texto de enlace | Destino actual |
|---|---|---|---|
| 01 | Después del ejercicio | explorar una carrera fuera del organigrama | /articulos/el-mapa-que-nadie-nos-dio-como-se-construye-una-carrera-fuera-del-organigra |
| 01 | En el cierre sobre acompañamiento | acompañamiento para una transición de carrera | /personas |
| 02 | Al tratar la transición interna | atravesar la liminalidad profesional | /articulos/liminalidad-el-espacio-que-nadie-te-enseno-a-cruzar-en-una-transicion-de-ca |
| 02 | Tras describir el ecosistema de pares | experiencias de comunidad para ejecutivos | /comunidad-y-experiencias |
| 02 | Al cerrar la planificación | Diseño de Carrera | /diseno-de-carrera |
| 03 | Después de presentar las seis esferas | el modelo LIFE en Diseño de Carrera | /diseno-de-carrera |
| 03 | Para ampliar la preparación del retiro | rediseñar la jubilación desde los 40 | /articulos/redisenando-la-jubilacion-tradicional-a-partir-de-los-40 |
| 04 | Al explicar Salud dentro de LIFE | las seis dimensiones del modelo LIFE | /diseno-de-carrera |
| 04 | Como lectura sobre decisiones y desgaste | agotamiento en ejecutivos de alto desempeño | /articulos/el-costo-silencioso-de-aguantar-todo-el-burnout-que-solo-les-pasa-a-los-que |
| 05 | Al introducir la exploración | preparar tu propuesta antes de buscar | /articulos/gate-1-de-tu-carrera-el-lanzamiento-importante-empieza-antes-de-salir-al-me |
| 05 | Cuando se describan opciones independientes | construir una carrera fuera del corporativo | /articulos/el-mapa-que-nadie-nos-dio-como-se-construye-una-carrera-fuera-del-organigra |
| 05 | En la invitación final | planificar tu siguiente etapa profesional | /diseno-de-carrera |
| 06 | Después de delimitar salud y coaching | salud y planificación de una transición | /articulos/el-costo-oculto-que-no-consideras-en-tu-transicion-de-carrera-ejecutiva |
| 06 | Al describir opciones de desarrollo, sin prometer tratamiento | acompañamiento profesional para ejecutivos | /personas |
| 07 | En lugar de «dejar tus datos aquí» y la URL pegada | conocer el Retiro Conscious Leadership | /comunidad-y-experiencias |
| 07 | Al abordar fricciones y expectativas entre líderes | acompañamiento para equipos y culturas | /empresas |
| 08 | Tras definir carrera líquida | convertir experiencia en una propuesta fuera del corporativo | /articulos/el-mapa-que-nadie-nos-dio-como-se-construye-una-carrera-fuera-del-organigra |
| 08 | En la invitación a acompañamiento individual | Transición de Carrera | /personas |
| 08 | Si se ofrece trabajo entre pares | LifePlacement y comunidad de ejecutivos | /comunidad-y-experiencias |
| 09 | Después del inventario | planificar tu carrera a largo plazo | /diseno-de-carrera |
| 09 | Al contrastar una oferta concreta | evaluar la cultura de una empresa | /articulos/como-saber-si-la-cultura-de-una-empresa-es-para-ti-la-clave-esta-en-la-info |
| 10 | Para profundizar en horizontes de carrera | el marco de los cuatro cuartos | /articulos/de-sprint-a-maraton-tu-carrera-necesita-otro-mapa-ya-no-de-ciclos-sino-de-c |
| 10 | Al proponer una hoja de ruta | Diseño de Carrera | /diseno-de-carrera |
| 11 | Al distinguir cierre y retiro | planificar la jubilación de forma integral | /articulos/redisenando-la-jubilacion-tradicional-a-partir-de-los-40 |
| 11 | Al hablar de construir vínculos | comunidad y experiencias para ejecutivos | /comunidad-y-experiencias |
| 12 | Al presentar la planificación integral | el modelo LIFE para diseñar tu siguiente etapa | /diseno-de-carrera |
| 12 | En un párrafo dirigido a RH que acompañe retiros | Executive Longevity Program para organizaciones | /empresas |
| 12 | Para desarrollar el cierre de identidad | offboarding personal | /articulos/y-si-el-siguiente-paso-en-tu-carrera-fuera-tu-propio-off-boarding |
| 13 | Tras delimitar qué se puede trabajar en carrera | acompañamiento individual para tu momento profesional | /personas |
| 13 | Solo en un cierre voluntario y discreto | contactar con Claudia | /contacto |
| 14 | Al desarrollar horizonte temporal | diseñar la carrera con el marco de los cuatro cuartos | /articulos/de-sprint-a-maraton-tu-carrera-necesita-otro-mapa-ya-no-de-ciclos-sino-de-c |
| 14 | Al hablar de retiro | planificar la jubilación desde los 40 | /articulos/redisenando-la-jubilacion-tradicional-a-partir-de-los-40 |
| 14 | En el cierre práctico | Diseño de Carrera | /diseno-de-carrera |
| 15 | En el séptimo filtro | elegir un coach o asesor de carrera | /articulos/en-manos-de-quien-dejarias-tu-carrera |
| 15 | En el cierre para quien cambia de rol | acompañamiento en Transición de Carrera | /personas |
| 16 | Tras las preguntas sobre trayectoria | acompañamiento para decisiones de carrera | /personas |
| 16 | Como lectura de reflexión, una vez corregida | revisar aprendizajes y prioridades después de los 40 | /articulos/redescubriendo-tu-carrera-a-los-40-la-clave-biologica-que-nadie-te-cuenta |
| 17 | Al completar el inventario | preparar tu Gate 1 antes de buscar | /articulos/gate-1-de-tu-carrera-el-lanzamiento-importante-empieza-antes-de-salir-al-me |
| 17 | Para convertirlo en un plan | Diseño de Carrera | /diseno-de-carrera |
| 18 | Después de orientar sobre necesidades individuales | programas de acompañamiento para personas | /personas |
| 18 | En el apartado de outplacement para RH | Executive Longevity Program | /empresas |
| 18 | Al explicar apoyo para valorar ofertas | evaluar la cultura antes de aceptar una oferta | /articulos/como-saber-si-la-cultura-de-una-empresa-es-para-ti-la-clave-esta-en-la-info |

Los enlaces hacia Personas, Empresas o Comunidad llegan a páginas contenedoras verificadas, no a fichas de servicio inventadas. El texto que los preceda debe explicar qué se encontrará. No suponer anclas a partir del ID de un ítem del CMS. El contacto de la ficha 13 es voluntario y discreto; no convertir una experiencia sensible en presión comercial.

## Qué se puede aplicar desde el CMS tras aprobar

| Campo / acción | Artículos | Dependencia editorial |
|---|---|---|
| Completar seo_title | Los 18 | Texto exacto en cada ficha; no concatenar automáticamente otra firma. Mantener distinción respecto del H1 |
| Completar meta_description | Los 18 | 120–160 caracteres propuestos; no prometer una guía o ejercicio antes de incorporarlo al cuerpo |
| Completar excerpt | Los 18 | Extracto distinto de la descripción y sin fechas artificiales |
| Completar cover_image_alt | Los 18 | Basado en portada examinada; la imagen compartida mantiene descripción común, sin falsear un tema propio |
| Corregir alt de imagen interior | Ficha 16 | Reemplazar image1.jpeg por la descripción visual propuesta, mediante edición del cuerpo |
| Editar título editorial / H1 | Los 18 tienen propuesta | Requiere aprobación de voz y enfoque; el CMS modifica el título, no la plantilla |
| Cambiar slug | Solo si se aprueba cada migración | Aunque el campo pueda editarse en CMS, NO es una acción aislada: necesita redirección coordinada |

La integración devuelve estos campos y documenta su uso. No se realizó una sesión de edición del CMS ni se validó la distribución exacta de sus controles. Si un campo no está expuesto en la interfaz, registrar el impedimento y resolverlo en otra etapa; no recurrir a escritura SQL para sortearlo.

**Mantener sin cambios:** published_at, original_published_at, source_url, canonical_url y noindex. Conservar origen LinkedIn no implica asignarle canonical. No fabricar una fecha de actualización editorial; si una futura edición cambia updated_at automáticamente, documentar la revisión real.

## Qué requiere trabajo editorial

1. Aprobar títulos/H1, propósito de cada pieza y reparto de intenciones antes de reescribir. Las fichas traen jerarquía H2/H3, párrafos localizados y aporte nuevo específico.
2. Redactar y revisar las plantillas o ejercicios propuestos: columnas de transición (1), propuesta de valor (2), seis dimensiones (3), preguntas a profesionales de salud (4), experimentos de identidad (5), preguntas sin diagnóstico (6), elección de retiro (7), alternativas de carrera (8), inventario Gate 1 (9), revisión semanal (10), mapa de cierre (11), decisiones de retiro (12), preguntas opcionales de apoyo (13), caminos de lectura (14), matriz de cultura (15), prioridades laborales (16), inventario de experiencia (17) y tabla de servicios (18).
3. Revisar afirmaciones y fuentes. Ejemplos prioritarios: medicina biológica/carga alostática (4), 70% y umbral tres de cuatro (6), estadísticas y semanas de pensión (12), hemisferios y reorganización cerebral (16), septenios y mecanismos neurológicos (17). Si no hay respaldo adecuado, retirar la afirmación en vez de vestirla de certeza.
4. Localizar referencias pendientes: van Gennep (1), Working Identity (5), herramientas del retiro (7), ocho dimensiones (10), Wilson/Company of One (11), Waxman y atribuciones a Stanford/Snyder (14), Blink (15), EMCC y credenciales individuales (18). Una fuente localizada en el informe no valida todas las afirmaciones de una pieza.
5. Validar relatos y permisos: ejemplo de directora y grupo de ocho (2); coachee y horizonte de 3,5 años (3); experiencia de diagnóstico y directora de Big Four (4); Lorena y mentora (6); Gerardo (8); ejecutiva con cambio de país (9); citas y vivencias personales (10, 13). No añadir nuevos resultados, testimonios ni identidades.
6. Resolver vigencia: nombres Longevity Careers, Career Longevity, Life and Career Placement y programa nuevo frente a LifePlacement, Transición de Carrera y Diseño de Carrera. No dar por hecho que son sinónimos. Confirmar calendario del retiro, formulario y referencias temporales.
7. Corregir semántica del cuerpo: firmas como párrafos, listas reales, H2 por tema y H3 para subtemas; añadir estructura a la ficha 8. No agregar otro H1 al contenido enriquecido.
8. Incorporar enlaces contextuales aprobados, con las rutas existentes de la tabla. No usar las URLs nuevas propuestas antes de que existan.

## Cambios que requieren redirecciones

Si se aprueban las seis reparaciones de truncamiento, habrá seis mapeos; si también se aprueban las cuatro migraciones opcionales, serán diez. No se implementa ninguno en esta etapa.

| Ficha | Ruta anterior que debe seguir funcionando | Destino propuesto | Tipo de decisión |
|---|---|---|---|
| 01 | `/articulos/liminalidad-el-espacio-que-nadie-te-enseno-a-cruzar-en-una-transicion-de-ca` | `/articulos/liminalidad-transicion-de-carrera` | Reparar truncamiento |
| 02 | `/articulos/el-mapa-que-nadie-nos-dio-como-se-construye-una-carrera-fuera-del-organigra` | `/articulos/carrera-fuera-del-corporativo` | Reparar truncamiento |
| 03 | `/articulos/de-sprint-a-maraton-tu-carrera-necesita-otro-mapa-ya-no-de-ciclos-sino-de-c` | `/articulos/diseno-carrera-largo-plazo-cuatro-cuartos` | Reparar truncamiento |
| 06 | `/articulos/el-costo-silencioso-de-aguantar-todo-el-burnout-que-solo-les-pasa-a-los-que` | `/articulos/agotamiento-ejecutivo-decisiones-carrera` | Reparar truncamiento |
| 07 | `/articulos/llevas-anos-resolviendo-todo-menos-a-ti` | `/articulos/retiro-liderazgo-consciente` | Migración opcional |
| 09 | `/articulos/gate-1-de-tu-carrera-el-lanzamiento-importante-empieza-antes-de-salir-al-me` | `/articulos/gate-1-preparar-cambio-carrera` | Reparar truncamiento |
| 15 | `/articulos/como-saber-si-la-cultura-de-una-empresa-es-para-ti-la-clave-esta-en-la-info` | `/articulos/evaluar-cultura-empresa-antes-aceptar-oferta` | Reparar truncamiento |
| 16 | `/articulos/el-climax-de-la-sabiduria-femenina-liderar-en-la-etapa-de-la-reorganizacion` | `/articulos/menopausia-carrera-liderazgo` | Migración opcional |
| 17 | `/articulos/redescubriendo-tu-carrera-a-los-40-la-clave-biologica-que-nadie-te-cuenta` | `/articulos/revisar-carrera-despues-40` | Migración opcional |
| 18 | `/articulos/en-manos-de-quien-dejarias-tu-carrera` | `/articulos/como-elegir-coach-carrera` | Migración opcional |

En una fase técnica separada, coordinar publicación del nuevo slug y redirección permanente 301 o 308 del anterior al nuevo. Conservar el ID del artículo; revisar colisiones; actualizar enlaces del cuerpo y referencias editoriales; revisar las rutas heredadas /newsletter/:slug y variantes con barra final para evitar destinos rotos o cadenas innecesarias. No basta con cambiar el slug desde el CMS: una ruta inexistente no recupera automáticamente el registro por ID.

Comprobaciones futuras de aceptación: ruta nueva devuelve el artículo correcto; antigua redirige permanentemente al destino aprobado; no hay bucles; enlaces internos usan el destino final; el origen LinkedIn se conserva; no cambia la política de indexación. Esto es un plan de validación, no una revisión o modificación de infraestructura realizada ahora.

## Decisiones pendientes de aprobación de Claudia

| Ficha | Decisión concreta |
|---|---|
| 01 | Aprobar el ejercicio, los matices sobre propósito y el nuevo H1; validar la referencia conceptual. |
| 02 | Validar los relatos existentes y si la denominación del acompañamiento debe alinearse con LifePlacement. |
| 03 | Aprobar atribución, flexibilización de edades y correspondencia entre el marco externo y LIFE. |
| 04 | Revisión por profesional de salud, alcance del relato personal, eventual sustitución de portada y nombre del programa. No aplicar los metadatos propuestos hasta aprobar la reformulación. |
| 05 | Aprobar nuevo encuadre, atribución a Ibarra y nombre de programa. |
| 06 | Aprobar corrección del título, retirar o documentar cifras, revisión sanitaria y anonimización de testimonios existentes. |
| 07 | Confirmar calendario, vigencia del formulario, duración del formato actual y descripción de prácticas. Aprobar el cambio opcional de slug. |
| 08 | Validar caso, anonimización, alcance del acompañamiento y nombres comerciales. |
| 09 | Validar el caso y la terminología de herramientas; aprobar la eliminación de referencias temporales caducadas. |
| 10 | Acordar cómo conviven ocho dimensiones y LIFE, y cuánto conservar del ritual estacional. |
| 11 | Aprobar definición propia, referencias y actualización del contexto formativo de Claudia. |
| 12 | Aprobar retirada o sustitución documentada de estadísticas, alcance mexicano y revisión de referencias previsionales. |
| 13 | Claudia debe aprobar el grado de explicitud del título, exposición de su experiencia y privacidad de personas aludidas. |
| 14 | Aprobar función introductoria, definición de longevidad y depuración de atribuciones científicas. |
| 15 | Aprobar matriz y matices sobre sesgos; conservar el foco en el candidato, sin convertirlo en venta de consultoría empresarial. |
| 16 | Aprobar nueva orientación, revisión experta, retiro de afirmaciones no respaldadas y cambio opcional de slug. No aplicar metadatos de forma aislada. |
| 17 | Aprobar retiro de la promesa biológica, nuevo título y migración opcional del slug; decidir si queda alguna referencia biográfica. |
| 18 | Aprobar comparación neutral, alcance del outplacement, terminología y credenciales vigentes. Decidir si compensa migrar la URL. |

Además, aprobar el reparto de intenciones del conjunto, el orden de trabajo, el vocabulario común de los servicios y la política de portadas compartidas. Elegir expresamente cuáles de las seis reparaciones y cuatro migraciones opcionales se autorizan. Las nuevas piezas sugeridas para cubrir vacíos son un backlog editorial, no encargo de implementación ni nuevas páginas aprobadas.

## Secuencia de aplicación posterior

1. Claudia revisa este plan y las fichas; registra aprobación por ID, con decisiones sobre fuentes, relatos, títulos y slugs separadas.
2. Resolver P0 y las dependencias de precisión de cada P1. Redactar primero el cuerpo final que cumpla la promesa de búsqueda.
3. Tras aprobación, aplicar desde CMS contenido y metadatos en tandas pequeñas y comprobar lectura, jerarquía, alt y enlaces. No hacer una carga masiva sin revisión individual.
4. Solo en una etapa técnica autorizada, ejecutar los cambios de slug con sus redirecciones. Si no se autoriza esa etapa, conservar las rutas actuales.
5. Confirmar que cada artículo responde a su pregunta, distingue experiencia de evidencia y ofrece un siguiente paso útil. No activar indexación, modificar canonicals ni desplegar como consecuencia implícita de aprobar la redacción.

## Verificación de esta entrega y límites

Se generaron únicamente los dos documentos solicitados. Se verificó cobertura de 18 IDs únicos, propuestas de título y descripción únicas, longitudes objetivo, correspondencia de enlaces internos con rutas consultadas y registro de slugs anteriores. No se hicieron cambios en Supabase, contenidos publicados, slugs, componentes, animaciones, diseño ni infraestructura. No hubo commit, push, build ni despliegue.

La evaluación de rendimiento sigue pendiente de datos reales; la revisión científica y de permisos no se considera completada por esta propuesta. No se cotejaron versiones completas de LinkedIn ni se verificó el estado HTTP del sitio desplegado. Ninguna limitación se suplió con métricas, testimonios o URLs inventados.
