import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'vite';
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
try{
 const React=await import('react');
 const {renderToStaticMarkup}=await import('react-dom/server');
 const {MemoryRouter}=await import('react-router-dom');
 const {default:App}=await server.ssrLoadModule('/src/App.jsx');
 const {splitTitle}=await server.ssrLoadModule('/src/pages/HomePage/HomePage.jsx');
 const {safeHref,publishedArticles,content}=await server.ssrLoadModule('/src/components/institutional/content.js');
 const {mergeCmsContent}=await server.ssrLoadModule('/src/integration/eze-cms/useCmsSection.ts');
 const {resolveBusinessTestimonials,parsePhases,splitResult,splitCases}=await server.ssrLoadModule('/src/pages/EmpresasPage/content.js');
 for(const route of ['/','/ejecutivos','/empresas','/comunidad-y-experiencias','/diseno-de-carrera','/contacto','/contacto?tipo=empresa&servicio=coaching-ejecutivo','/articulos','/articulos/no-disponible','/gracias','/no-existe']){
  const html=renderToStaticMarkup(React.createElement(MemoryRouter,{initialEntries:[route]},React.createElement(App)));
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,route);
  assert.ok(html.includes('Claudia Sánchez Urencio'));
  assert.ok(!html.includes('Página pendiente de desarrollo'));
  if(route==='/gracias')assert.ok(!html.includes('Tu reserva se realizó correctamente'));
  if(route.includes('tipo=empresa'))assert.ok(html.includes('id="contact-company"'));
  if(route==='/contacto')assert.ok(!html.includes('id="contact-company"'));
  if(route==='/empresas'){
   // Copy definitivo de Empresas: cada texto aparece completo (sin etiquetas), con las nueve secciones en orden.
   const company=content['/empresas'];
   const plain=html.replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&amp;/g,'&').replace(/\u00a0/g,' ');
   const has=value=>assert.ok(plain.includes(value),`Empresas: falta «${value}»`);
   assert.ok(!html.includes('Testimonios pendientes de verificación'));
   const order=['hero','desafios','servicios','coaching-ejecutivo-directores','equipos-culturas-fascinantes','herramientas','experiencia','proceso','testimonios','contacto'].map(id=>html.indexOf(`id="${id}"`));
   assert.ok(order.every((p,i)=>p>=0&&(i===0||p>order[i-1])),'Empresas: nueve secciones en orden');
   for(const value of ["PARA EMPRESAS","Cuando una organización cambia, sus líderes también necesitan evolucionar.","Trabajo con líderes y equipos que tienen que reacomodarse ante una transición: la que ya pasó, la que están viviendo o la que viene. Cada programa entra en un momento preciso de esa transición.","Explora las soluciones","ENCUENTRA TU PROGRAMA","Momento de la organización","Tienes directores que quieres preparar para el siguiente nivel, acompañar en un cambio de puesto o integrar a un nuevo equipo","Tu equipo directivo se está formando, se integra o viene de un cambio","Conocer el programa","01 / COACHING EJECUTIVO","Coaching Ejecutivo para Directores","Tus directores dan resultados. ¿Están listos para el siguiente nivel?","A quién va dirigido","Qué resuelve","Cómo lo trabajamos","Resultado","directores de alto desempeño a quienes la empresa quiere preparar para un rol de mayor alcance, directores en transición de puesto y directores que se integran a un nuevo equipo.","los resultados que los trajeron hasta aquí no bastan para el siguiente nivel. Muchas veces el “qué” está resuelto y lo que hay que trabajar es el “cómo”.","diagnóstico 360 con Leadership Circle Profile y How to Fascinate, proceso 1:1 con objetivos acordados con la empresa, y sesiones de alineación y resultados con el jefe directo y RH. Incluye planeación de carrera y, para quien llega a un nuevo rol o equipo, el proceso de New Leader Assimilation para acelerar su integración. Se puede hacer de forma individual o con un grupo de directores.","un nuevo liderazgo, colaborativo, y directores listos para crecer dentro de la organización.","02 / DESARROLLO DE EQUIPOS","Equipos y Culturas Fascinantes","Tu equipo directivo se está formando, se integra o viene de un cambio.","equipos directivos, áreas funcionales, equipos comerciales y mandos medios que se reorganizan, integran nuevos miembros o tienen que cumplir una nueva estrategia juntos.","un equipo de muy buenos líderes no siempre funciona como equipo. Resolvemos la fricción y la convertimos en comunicación: el equipo se conoce mejor, conversa distinto y avanza hacia un fin común.","en cuatro momentos:","01. Diagnóstico","How to Fascinate de cada integrante, entrevistas 1:1 y grupos de enfoque.","02. Radiografía del equipo como sistema","el equipo ve cómo es y cómo lo perciben, sus patrones de comunicación y la huella que quiere dejar.","03. Team coaching","se trabajan los hallazgos: conversaciones, acuerdos, toma de decisiones y responsabilidad.","04. Cascadeo","lo que construyó el equipo se lleva a los diferentes equipos de la organización.","dejamos de trabajar en silos para convertirnos en un sistema de equipo.","En Grisi acompañamos durante dos años a directores y mandos medios de toda la cadena de valor;","en Nestlé, un equipo de 30 personas se mantuvo integrado y cohesionado durante dos años.","HERRAMIENTAS DE DIAGNÓSTICO","Diagnósticos reconocidos","Trabajamos con diagnósticos reconocidos: How to Fascinate (cómo te perciben y cómo aportas valor), Gallup CliftonStrengths (fortalezas) y Leadership Circle Profile (360 de liderazgo).","Cómo te perciben y cómo aportas valor.","Gallup CliftonStrengths","Fortalezas.","360 de liderazgo.","EXPERIENCIA CORPORATIVA","Experiencia dentro de las organizaciones. Perspectiva para acompañarlas.","Durante 15 años trabajé en Recursos Humanos y desarrollo organizacional en compañías internacionales como Diageo y Kraft Foods, participando en decisiones de talento, liderazgo y transformación.","Porque desarrollar personas también implica comprender el negocio en el que trabajan.","CÓMO TRABAJAMOS","Cada organización tiene desafíos propios. El acompañamiento también debe serlo.","Conversamos con Recursos Humanos o la dirección para comprender el contexto, los desafíos y los objetivos de la organización.","Propuesta a tu medida","Diseñamos una intervención alineada con las necesidades de los líderes, los equipos y el negocio.","Intervención y resultados","Implementamos el acompañamiento y compartimos un reporte de hallazgos y avances para orientar los siguientes pasos.","TESTIMONIOS","Lo que cambia en los equipos que acompaño.","Subdirectora Comercial en Softys","Gerente General en DON SATUR SRL","HABLEMOS DE TU ORGANIZACIÓN","Diseñemos una intervención acorde con tu organización.","Cuéntame qué desafío están enfrentando y exploremos cómo acompañar a tus líderes y equipos.","Solicitar información"])has(value);
   assert.equal(plain.split('Muchas veces el “qué” está resuelto').length,2,'La frase destacada no se duplica');
   for(const item of company.testimonios.items){has(item.author);has(item.quote);}
   assert.ok(html.includes('lang="en"'),'La cita de Daniel conserva su idioma');
   assert.ok(html.includes('aria-hidden="true">RS</span>'));
   assert.deepEqual(company.testimonios.items.map(i=>i._id),['ana-cristina','daniel-iturbe','ricardo-schmidt'],'Empresas: Ana Cristina, Daniel y Ricardo');
   for(const photo of ['ana-cristina.jpg','daniel-iturbe.jpg'])assert.ok(html.includes(`/assets/claudia-sanchez/testimonials/${photo}`)&&existsSync(`public/assets/claudia-sanchez/testimonials/${photo}`),photo);
   assert.ok(!/linkedin\.com\/in\/claudiasanchezurencio\/details\/recommendations/.test(html.slice(html.indexOf('id="testimonios"'),html.indexOf('id="contacto"'))),'Empresas: sin enlace genérico por testimonio');
   // Sin servicios retirados, logotipos, Calendly ni formularios en el contenido de la página (el pie es global).
   const main=html.slice(html.indexOf('id="hero"'),html.indexOf('</main>'));
   for(const banned of ['LifePlacement','Executive Longevity','utplacement','calendly.com','<form','Grisi.png','Nestle.png','diageo','kraft.png','Extracto de recomendación'])assert.ok(!main.includes(banned),`Empresas no debe incluir «${banned}»`);
   assert.ok(html.includes('href="#desafios"'),'Hero → Momento de la organización');
   for(const item of company.desafios.items)assert.ok(html.includes(`href="#${item._id}"`)&&html.includes(`id="${item._id}"`),`Situación → ${item._id}`);
   const ctas=[...html.matchAll(/<a class="editorial-button[^"]*" href="([^"]+)"/g)].map(m=>m[1]);
   assert.equal(ctas.filter(h=>h==='/contacto?tipo=empresa').length,4,'Los cuatro «Solicitar información» llevan a /contacto (formulario de empresa)');
   assert.ok([...main.matchAll(/href="(https?:[^"]+)"/g)].every(m=>m[1].startsWith('https://www.linkedin.com/in/claudiasanchezurencio/details/recommendations/')),'Empresas no enlaza destinos externos inventados');
  }
  if(route==='/'){
   const home=content['/'];
   const text=html.replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&amp;/g,'&');
   // Los títulos van en dos tonos (la segunda parte en <em>): el texto se compara sin etiquetas.
   const plain=text.replace(/<[^>]+>/g,'');
   for(const value of [home.hero.eyebrow,home.hero.paragraph1,home.hero.cta.label,home.hero.secondaryCta.label,home['por-que-conmigo'].title,home['por-que-conmigo'].paragraph1,home.momentos.title,home.resultados.eyebrow,home.resultados.title,home.testimonios.title,home.testimonios.closingTitle,home.articulos.title,home.articulos.paragraph1,home.articulos.newsletter.label,home.contacto.title,home.contacto.paragraph1])assert.ok(plain.includes(value),`Inicio: falta «${value}»`);
   assert.match(html,/<h1 id="home-hero-title"[^>]*><span>Tu carrera sostiene<\/span> <em>mucho más que un puesto\.<\/em><\/h1>/,'H1 = título principal');
   for(const item of home['por-que-conmigo'].items)assert.ok(text.includes(item.title)&&text.includes(item.description),item.title);
   assert.equal(home.momentos.items.length,6,'Seis situaciones');
   for(const item of home.momentos.items){assert.ok(text.includes(`“${item.quote}”`),item._id);assert.ok(html.includes(`href="${item.href}"`),item.href);}
   for(const item of home.resultados.items)assert.ok(text.includes(item.value)&&text.includes(item.label),item.value);
   // Sobre mí: entre «Por qué conmigo» y «¿En qué momento estás?», con el texto aprobado palabra por palabra.
   assert.ok(html.indexOf('id="por-que-conmigo"')<html.indexOf('id="sobre-mi"')&&html.indexOf('id="sobre-mi"')<html.indexOf('id="momentos"'),'Sobre mí después de Por qué conmigo y antes de los momentos');
   // Las cifras de trayectoria van dentro de Sobre mí, después del relato: ya no son una sección independiente.
   const statsStart=html.indexOf('id="resultados"');
   assert.ok(html.indexOf('id="sobre-mi"')<statsStart&&statsStart<html.indexOf('id="momentos"'),'Cifras de trayectoria dentro de Sobre mí');
   assert.ok(!/<section[^>]*id="resultados"/.test(html),'Trayectoria y experiencia no es una sección autónoma');
   const aboutHtml=html.slice(html.indexOf('id="sobre-mi"'),statsStart);
   const aboutText=aboutHtml.replace(/<[^>]+>/g,'').replace(/\u00a0/g,' ').replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&amp;/g,'&');
   for(const value of ['Sobre mí','Conozco las transiciones de carrera desde ambos lados.','Durante 15 años diseñé la estrategia de talento de multinacionales como Kraft Foods y Diageo: planes de sucesión, desarrollo de líderes y carreras ejecutivas. Estuve en la mesa donde se decide quién crece, quién sucede a quién y quién sale.','Después de los 40 me tocó vivirlo a mí. Viví una reestructura desde dentro, dejé el corporativo y tuve que volver a ser aprendiz. Más tarde reinicié en otros países. Aprendí que lo que más asusta no es el cambio, sino la transición.','Hoy mi especialidad es la longevidad de carrera: acompaño a directivos que tienen 20 o 30 años de trabajo por delante, con la mirada de quien decide y de quien ha tenido que reinventarse.','Master Career & Leadership Coach acreditada por la ICF · Máster en Diversidad Intergeneracional'])assert.ok(aboutText.includes(value),`Sobre mí: falta «${value}»`);
   assert.equal((aboutHtml.match(/<p[ >]/g)||[]).length,5,'Sobre mí: antetítulo, tres párrafos y credenciales');
   assert.equal((aboutHtml.match(/<h[1-6][ >]/g)||[]).length,1,'Las credenciales no son un título');
   assert.equal(aboutText.split('lo que más asusta').length,2,'La frase sobre la transición solo dentro del segundo párrafo');
   assert.ok(!/<(blockquote|em|a|button)[ >]/.test(aboutHtml.replace(/<h2[\s\S]*?<\/h2>/,'')),'Sin cita destacada, botones ni enlaces');
   assert.match(aboutHtml.replace(/<(?!\/?h2)[^>]+>/g,''),/<h2 id="about-title"[^>]*>Conozco las transiciones de carrera desde ambos lados\.<\/h2>/,'Título de Sobre mí como h2');
   const aboutImgs=[...aboutHtml.matchAll(/<img[^>]+src="([^"]+)"/g)].map(m=>m[1]);
   assert.deepEqual(aboutImgs,['/assets/claudia-sanchez/claudia-sobre-mi.jpg'],'Una sola fotografía real de Claudia, distinta del hero');
   assert.ok(existsSync(`public${aboutImgs[0]}`)&&aboutImgs[0]!==home.hero.image,'La foto existe y no repite la del hero');
   // Sin logotipos corporativos en Inicio: Claudia no tiene confirmación para usarlos.
   assert.ok(!('logos' in home.resultados)&&!('logosTitle' in home.resultados),'Resultados sin logotipos en los datos');
   const results=html.slice(statsStart,html.indexOf('id="momentos"'));
   assert.ok(!/<img/i.test(results)&&!/Clientes</.test(results),'Resultados sin logotipos ni rótulo de clientes');
   const resultsText=results.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
   for(const value of [home.resultados.eyebrow,home.resultados.title,...home.resultados.items.flatMap(item=>[item.value,item.label])])assert.ok(resultsText.includes(value),`Trayectoria: falta «${value}»`);
   assert.match(results,/<h3 id="results-title"[^>]*>/,'El título de trayectoria es un h3 dentro de Sobre mí');
   assert.ok(!/<img[^>]+\/testimonials\/(aldor|BCD|beck|Bosch|Coca|del|Genomma|Grisi|Hershey|kenvue|kuehne|Loreal|Nestle|Polimeros|William|Zeiss|diageo|kraft)/i.test(html),'Ningún logotipo corporativo en Inicio');
   for(const item of home.testimonios.items)assert.ok(text.includes(item.quote)&&text.includes(item.author),item.author);
   assert.ok(html.includes('href="https://substack.com/@claudiasanchezurencio"'),'Newsletter en Substack');
   assert.ok(!/linkedin\.com\/(newsletters|build-relation)/.test(html.split('<footer class="institutional-footer"')[0]),'Inicio conserva su newsletter');
   assert.equal((html.match(/href="https:\/\/calendly\.com\/claudiasanchezurencio\/45min"/g)||[]).length,3,'Calendly en hero, contacto y footer');
   for(const old of ['Anticipar. Diseñar. Ejecutar.','Tres formas de construir','Anticipación','id="servicios"','id="enfoque"','pillarIcon','Comencemos'])assert.ok(!html.includes(old),`Inicio conserva una sección reemplazada: ${old}`);
   assert.deepEqual([...html.matchAll(/<h([1-3])[ >]/g)].map(m=>+m[1]).filter((level,i,all)=>i&&level>all[i-1]+1),[],'Sin saltos en la jerarquía de encabezados');
  }
  if(route!=='/diseno-de-carrera'){
   const nav=html.slice(html.indexOf('id="institutional-nav"'),html.indexOf('</nav>'));
   assert.deepEqual([...nav.matchAll(/>([^<>]+)<\/a>/g)].map(m=>m[1]),['Inicio','Ejecutivos','Empresas','Comunidad','Artículos','Contacto'],`Menú principal en ${route}`);
   // Pie: marca, especialidad y derechos; canales como íconos cuyo nombre (editable en Eze CMS) es el nombre accesible; sin menú.
   const footerHtml=html.slice(html.indexOf('<footer class="institutional-footer"'));
   const site=content['/'].footer;
   for(const text of [site.brand,site.line,site.connectHeading,site.rightsText])assert.ok(footerHtml.includes(text),`Footer: ${text}`);
   for(const key of ['linkedin','newsletter','calendly','whatsapp','email'])assert.ok(footerHtml.includes(`data-label="${site[key].label}"`)&&footerHtml.includes(`aria-label="${site[key].label}`),`Footer: canal ${key} con ícono y nombre accesible`);
   assert.equal((footerHtml.match(/class="footer-social-link"/g)||[]).length,5,'Footer: cinco canales con ícono');
   assert.ok(!footerHtml.includes('footer-nav')&&!footerHtml.includes('Explorar'),'Footer sin menú de navegación');
   assert.ok(html.includes('href="mailto:clausurencio@gmail.com"')&&html.includes('https://api.whatsapp.com/send?phone=16892306889'));
  }
  console.log('SSR fallback OK:',route);
 }
 for(const url of ['javascript:alert(1)','data:text/html,hi','//evil.com','/\\evil.com','https:\n//evil.com',''])assert.equal(safeHref(url,'/contacto'),'/contacto');
 for(const url of ['/ejecutivos','#servicios','https://calendly.com/test','mailto:a@example.com','tel:+123'])assert.equal(safeHref(url),url);
 // /personas pasó a /ejecutivos: los enlaces antiguos (p. ej. publicados en Eze CMS) apuntan directo a la ruta nueva.
 for(const [from,to] of [['/personas','/ejecutivos'],['/personas/','/ejecutivos'],['/personas#plenitud-profesional','/ejecutivos#plenitud-profesional'],['/personas?x=1#a','/ejecutivos?x=1#a'],['/personas/otra','/personas/otra'],['/personas-x','/personas-x']])assert.equal(safeHref(from),to,from);
 {
  // Ejecutivos: cada texto aprobado, palabra por palabra y en el orden del recorrido (copiados del documento aprobado, no de content.json).
  const html=renderToStaticMarkup(React.createElement(MemoryRouter,{initialEntries:['/ejecutivos']},React.createElement(App)));
  const text=html.replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ');
  const APPROVED=[
   'PARA EJECUTIVOS',
   'Tu carrera tiene más de una vida. Diseña la siguiente.',
   'Acompaño a directivos a anticipar y repensar su transición de manera estratégica, para que cada transición sea el inicio de lo que sigue, con un nuevo propósito y las mejores herramientas de empleabilidad.',
   'Encuentra tu programa',
   'Cuando una carrera se mueve, se mueve todo lo demás. Por eso no miro solo el puesto: diseño tu carrera completa con una mirada integral. Subir, moverte o reinventarte: lo importante es progresar.',
   'TU SIGUIENTE PASO',
   '¿En qué momento de tu carrera te encuentras?',
   'Cada programa responde a un momento distinto de la transición. Empieza por ubicar el tuyo. Reconexión Profesional y Plenitud Profesional son programas de diseño de carrera; Liderazgo para el Siguiente Nivel es de desarrollo de liderazgo.',
   'Estás en transición y buscas tu siguiente paso',
   'Programa',
   'Reconexión Profesional',
   'Tu carrera va bien, pero ya piensas en lo que sigue',
   'Programa',
   'Plenitud Profesional',
   'Llegaste, o estás por llegar, a un rol mayor',
   'Programa',
   'Liderazgo para el Siguiente Nivel',
   'UNA BASE PARA AVANZAR',
   'Claridad para decidir. Herramientas para avanzar.',
   'Los tres programas incorporan herramientas de empleabilidad, diagnósticos de fortalezas y una estrategia personalizada para avanzar con claridad.',
   'Posicionamiento profesional',
   'Narrativa de valor, CV, LinkedIn y herramientas para comunicar tu experiencia y fortalecer tu posicionamiento.',
   'Diagnóstico de fortalezas',
   'Herramientas como How to Fascinate o Gallup para reconocer tus capacidades y comprender cómo aportas valor.',
   'Estrategia personal',
   'Un One Pager que sintetiza tu estrategia, prioridades y próximos pasos.',
   'Transición de carrera',
   'Reconexión Profesional',
   'Estás en transición y no sabes cuál es tu siguiente paso, ni cómo empezar a buscarlo.',
   'A quién va dirigido',
   'Directivos que dejaron o están por dejar una empresa, un rol o un país, y directivos que llevan mucho tiempo en una organización y hoy necesitan una nueva forma de buscar su siguiente paso, pero no saben cómo empezar a explorar otras opciones de carrera.',
   'Qué resuelve',
   'La incertidumbre de no saber qué sigue. Pasas de la confusión a una decisión y a un plan.',
   'Qué trabajaremos',
   'Reconectar con quién eres hoy y reconocer tus fortalezas.',
   'Definir hacia dónde orientar tu siguiente etapa profesional.',
   'Construir tu narrativa profesional y actualizar tu CV y LinkedIn.',
   'Identificar empresas, oportunidades y posibles caminos de carrera.',
   'Activar estratégicamente tu red de contactos.',
   'Incorporar sesiones con un Head Hunter.',
   'Resultado',
   'Tu One Pager de estrategia, tus herramientas actualizadas (narrativa, CV y LinkedIn) y un plan de visibilidad activado.',
   'Conoce Diseño de Carrera',
   'Diseño de carrera a largo plazo',
   'Plenitud Profesional',
   'Tu carrera va bien, pero ya piensas en lo que sigue. Diséñalo antes de que llegue.',
   'A quién va dirigido',
   'Directivos con trabajo que quieren planear con tiempo los próximos años de su carrera, cambien o no de empleo.',
   'Qué resuelve',
   'Diseñar una carrera larga con una mirada integral. No solo el siguiente puesto, sino todo lo que tu carrera sostiene: finanzas, bienestar, familia, propósito.',
   'Cómo lo trabajamos',
   'Todo lo de Reconexión, más diseño y planeación estratégica de carrera a largo plazo y rutas paralelas (consultoría, consejos, proyecto propio).',
   'Una mirada integral, acompañada por especialistas.',
   'Un ecosistema de especialistas que trabajan conmigo como equipo: búsqueda ejecutiva, planeación financiera, bienestar y desarrollo de fortalezas.',
   'Búsqueda ejecutiva',
   'Planeación financiera',
   'Bienestar',
   'Desarrollo de fortalezas',
   'Resultado',
   'Una estrategia de carrera para los próximos años, sostenible en lo profesional, lo financiero y lo personal.',
   'Conoce Diseño de Carrera',
   'Desarrollo de liderazgo',
   'Liderazgo para el Siguiente Nivel',
   'Te promovieron, cambiaste de empresa o de país, o te preparas para un rol mayor.',
   'A quién va dirigido',
   'Directivos que asumen un rol con más alcance, o que se preparan para él, y necesitan liderar distinto.',
   'Qué resuelve',
   'Dar el salto de nivel. Lo que te trajo hasta aquí no basta para lo que sigue.',
   'Qué trabajaremos',
   'Diagnóstico de liderazgo mediante Leadership Circle Profile 360 o How to Fascinate.',
   'Presencia ejecutiva.',
   'Comunicación con alta dirección.',
   'Manejo de grupos de interés.',
   'Adaptación cultural.',
   'Resultado',
   'Un plan para tus primeros 90 días y un liderazgo a la altura del nuevo rol.',
   'Agenda una conversación',
   'CÓMO TRABAJAMOS',
   'Un proceso que parte de ti y se convierte en acción.',
   'Conversación de Carrera',
   'Comenzamos con una conversación de 45 minutos, sin costo y por Zoom, para entender tu momento profesional y lo que quieres lograr.',
   'Propuesta a tu medida',
   'Definimos el programa y el alcance del acompañamiento según tus objetivos, prioridades y necesidades.',
   'Proceso con entregable',
   'Trabajamos con objetivos claros, herramientas y acciones concretas para que avances con una estrategia que puedas llevar a la práctica.',
   'Agenda una conversación',
   'TRAYECTORIA',
   'Experiencia para acompañar decisiones importantes.',
   '15 años',
   'De experiencia corporativa.',
   '500+',
   'Ejecutivos acompañados.',
   '2.000+',
   'Horas de coaching.',
   'TESTIMONIOS',
   'Experiencias de quienes han dado el siguiente paso.',
   'José Herrera',
   'Director General',
   'Mónica Ruiz',
   'Business Development Leader | B2B Growth Specialist',
   'Atma S.',
   'HR Strategy | Talent & Culture Strategy | Leadership Advisor',
   'La transición profesional en sí es un gran desafío, el cual puede ser abrumador en muchas ocasiones y para ello es necesario ordenar tu pensamiento, así como tener mucha claridad de cuáles son tus fortalezas y debilidades. En ese sentido, Claudia es la persona ideal para acompañarte.',
   'Claudia no me pidió reinventarme, me enseñó a mirar mi realidad desde nuevos ángulos. Me acompañó con herramientas valiosas y se apoyó en otros expertos para que dejara de vivir con respuestas prestadas, permitiéndome reconocer que había cambiado pero que también se abría un nuevo panorama para explorar nuevas formas de seguir contribuyendo.',
   'Working with Clau was much more than a coaching process. It was an opportunity to gain clarity, understand myself better, and challenge the way I was thinking about my career and what could come next.',
   'COMENCEMOS',
   '¿Qué te gustaría construir en tu siguiente etapa?',
   'Ya sea que estés considerando una transición, anticipando nuevas posibilidades o preparándote para un rol de mayor liderazgo, podemos comenzar con una conversación.',
   'Agenda una conversación',
  ];
  let cursor=0;
  for(const value of APPROVED){const at=text.indexOf(value,cursor);assert.ok(at>=0,`Ejecutivos: falta «${value}» o no respeta el orden del recorrido`);cursor=at+value.length;}
  for(const forbidden of ['Este programa está dirigido a directivos','Next Level Leader','Herramientas Maestras','Esencial','VIP','Conoce mi trayectoria','precio','Para personas','Rafael','LITERAL','EDITORIAL','Tu carrera sostiene mucho más que un puesto','Cada etapa profesional','directores, vicepresidentes','Te preparas para asumir un rol de mayor liderazgo','De la incertidumbre a una dirección clara','Diseña una carrera que evolucione contigo','Prepárate para liderar con mayor alcance','especialista en búsqueda ejecutiva','Una propuesta a tu medida','Estrategia y acción'])assert.ok(!text.includes(forbidden),`Ejecutivos no debe mostrar «${forbidden}»`);
  assert.match(html,/<h1 id="ej-hero-title"/,'H1 = título principal');
  assert.ok(html.includes('href="#situaciones"')&&html.includes('id="situaciones"'),'El CTA del hero lleva al selector de programas');
  for(const id of ['reconexion-profesional','plenitud-profesional','liderazgo-siguiente-nivel']){
   assert.ok(html.includes(`<article id="${id}"`),`Ancla del programa ${id}`);
   assert.ok(html.includes(`href="#${id}"`),`Situación → programa ${id}`);
   // Reconexión y Plenitud llevan a Diseño de Carrera; Liderazgo para el Siguiente Nivel sigue yendo a Calendly.
   const programHref=id==='liderazgo-siguiente-nivel'?`https://calendly.com/claudiasanchezurencio/45min?utm_source=sitio-web&amp;utm_medium=ejecutivos&amp;utm_content=${id}`:'/diseno-de-carrera';
   assert.ok(html.includes(`data-program-cta="${id}"`)&&html.includes(`href="${programHref}"`),`CTA del programa ${id}`);
  }
  // Todos los «Agenda una conversación» de la página van al mismo evento de Calendly.
  const page=html.slice(html.indexOf('id="ej-hero-title"'),html.indexOf('<footer class="institutional-footer"'));
  const bookings=[...page.matchAll(/<a [^>]*href="([^"]+)"[^>]*>Agenda una conversación/g)].map(m=>m[1]);
  assert.equal(bookings.length,3,'Liderazgo para el Siguiente Nivel, Cómo trabajamos y cierre');
  assert.ok(bookings.every(href=>href.startsWith('https://calendly.com/claudiasanchezurencio/45min?')),'Mismo destino de agenda');
  // El ecosistema de especialistas pertenece únicamente a Plenitud.
  const article=id=>{const from=html.indexOf(`<article id="${id}"`);return html.slice(from,html.indexOf('</article>',from));};
  assert.ok(article('plenitud-profesional').includes('ecosistema de especialistas'));
  assert.ok(!article('reconexion-profesional').includes('cosistema')&&!article('liderazgo-siguiente-nivel').includes('cosistema'),'Ecosistema solo en Plenitud');
  assert.equal((html.match(/Acompaño a directivos a anticipar/g)||[]).length,1,'Una sola descripción en el hero');
  assert.ok(article('reconexion-profesional').includes('>Directivos que dejaron o están por dejar una empresa, un rol o un país, y directivos que llevan mucho tiempo en una organización y hoy necesitan una nueva forma de buscar su siguiente paso, pero no saben cómo empezar a explorar otras opciones de carrera.</p>'),'Texto original de Claudia en Reconexión');
  assert.ok(!html.includes('aria-label="Programas"><ol'),'Sin barra secundaria de programas');
  assert.equal((html.match(/target="_blank" rel="noopener noreferrer"/g)||[]).length>=6,true,'Calendly se abre en otra pestaña (los CTA internos a Diseño de Carrera no)');
  for(const photo of ['jose-herrera.jpg','monica-ruiz.jpg','atma-s.jpg'])assert.ok(html.includes(`/assets/claudia-sanchez/testimonials/${photo}`)&&existsSync(`public/assets/claudia-sanchez/testimonials/${photo}`),photo);
  assert.equal((html.match(/href="https:\/\/www\.linkedin\.com\/in\/claudiasanchezurencio\/details\/recommendations\/\?detailScreenTabIndex=0"/g)||[]).length,0,'Sin enlace genérico por recomendación (falta la URL directa de cada una)');
  assert.ok(html.includes('lang="en"'),'La cita en inglés declara su idioma');
  assert.ok(existsSync('public/assets/claudia-sanchez/claudia-ejecutivos.webp'),'Retrato del hero');
  const home=renderToStaticMarkup(React.createElement(MemoryRouter,{initialEntries:['/']},React.createElement(App)));
  assert.ok(!home.includes('href="/personas')&&home.includes('href="/ejecutivos"')&&home.includes('href="/ejecutivos#reconexion-profesional"'),'Inicio y el menú enlazan a /ejecutivos');
  assert.ok(!renderToStaticMarkup(React.createElement(MemoryRouter,{initialEntries:['/personas']},React.createElement(App))).includes('Página no encontrada'),'/personas no es un 404: redirige');
  const {splitPhrases,parseCount}=await server.ssrLoadModule('/src/pages/EjecutivosPage/text.js');
  const phrase='Subir, moverte o reinventarte: lo importante es progresar.';
  assert.equal(splitPhrases(phrase,['lo importante es progresar','no existe']).map(p=>p.text).join(''),phrase,'Destacar frases no altera el texto');
  assert.deepEqual(['15 años','500+','2.000+','2,000+'].map(v=>{const c=parseCount(v);return [c.target,c.format(c.target),c.format(0)];}),[[15,'15 años','0 años'],[500,'500+','0+'],[2000,'2.000+','0+'],[2000,'2,000+','0+']]);
  assert.equal(parseCount('sin cifra'),null);
  console.log('OK Ejecutivos: copy aprobado completo y en orden, anclas, Calendly por programa, testimonios y redirección de /personas.');
 }
 const fallback=content['/'].hero;
 const business=content['/empresas'].testimonios;
 assert.equal(resolveBusinessTestimonials({title:'Testimonios pendientes de verificación',items:[]},business),business);
 assert.equal(resolveBusinessTestimonials({...business,paragraph1:'Se publicarán cuando estén disponibles sus textos completos.'},business),business);
 const remoteBusiness=mergeCmsContent(business,{title:'Experiencias editadas',items:[{...business.items[2],quote:'Recomendación editada'}]});
 assert.equal(resolveBusinessTestimonials(remoteBusiness,business),remoteBusiness,'Las ediciones válidas del CMS deben conservarse');
 assert.deepEqual(resolveBusinessTestimonials(mergeCmsContent(business,{items:[]}),business).items,[],'Se respeta la baja intencional de la colección');
 const teams=content['/empresas'].servicios.items[1];
 assert.deepEqual(parsePhases(teams.phases).map(p=>[p.number,p.name]),[['01.','Diagnóstico'],['02.','Radiografía del equipo como sistema'],['03.','Team coaching'],['04.','Cascadeo']],'Cuatro momentos completos');
 assert.equal(parsePhases(teams.phases).map(p=>`${p.title}\n${p.text}`).join('\n\n'),teams.phases,'Los momentos se componen sin alterar el texto');
 const result=splitResult(teams.result);assert.equal(`${result.conclusion} ${splitCases(result.rest).join(' ')}`,teams.result,'El resultado se compone sin alterar el texto');
 assert.deepEqual(splitResult('Una sola oración.'),{conclusion:'Una sola oración.',rest:''});
 const updated=mergeCmsContent(fallback,{title:'Título editado',paragraph1:'Párrafo editado',cta:{label:'Consultar',href:'/contacto'},image:'/replacement.png',alt:'ALT editado'});
 assert.equal(updated.title,'Título editado');assert.equal(updated.paragraph1,'Párrafo editado');assert.equal(updated.cta.href,'/contacto');assert.equal(updated.cta.label,'Consultar');assert.equal(updated.image,'/replacement.png');assert.equal(updated.alt,'ALT editado');assert.equal(updated.paragraph2,fallback.paragraph2);
 assert.deepEqual(mergeCmsContent(fallback,{title:null,image:4}),fallback);
 assert.deepEqual(splitTitle('Tu carrera sostiene mucho más que un puesto.'),['Tu carrera sostiene','mucho más que un puesto.']);
 assert.deepEqual(splitTitle('Uno, dos y tres.'),['Uno,','dos y tres.']);
 const list=content['/ejecutivos'].programas.items;
 for(const values of [[],list.slice(1),[...list].reverse(),[...list,{...list[0],_id:'new'}]])assert.deepEqual(mergeCmsContent({items:list},{items:values}).items,values);
 const articles=[{_id:'a',slug:'a',title:'A',body:'Original',publishedAt:'2026-09-17',status:'published'},{_id:'b',slug:'b',title:'B',body:'Original',publishedAt:'2026-10-01',status:'published'}];
 assert.deepEqual(publishedArticles([...articles,{...articles[0],_id:'duplicate'}, {...articles[0],_id:'draft',slug:'draft',status:'draft'}, {...articles[0],_id:'empty',slug:'empty',body:''}]).map(a=>a.slug),['b','a']);
 console.log('OK: enlaces seguros, actualización CMS de texto/link/imagen/ALT, reemplazo/alta/baja/orden de arrays, publicación y orden de artículos.');
 const {previewIsAuthorized,CmsEditable}=await server.ssrLoadModule('/src/integration/eze-cms/CmsEditable.tsx');
 const {CmsEditableCollection}=await server.ssrLoadModule('/src/integration/eze-cms/CmsEditableCollection.tsx');
 const {CmsEditableGlobal}=await server.ssrLoadModule('/src/integration/eze-cms/CmsEditableGlobal.tsx');
 const sent=[];const parent={postMessage:(message,origin)=>sent.push({message,origin})};
 const config={siteSlug:'claudia-sanchez',supabaseUrl:'',supabasePublishableKey:'',cmsPreviewOrigin:'https://cms.example.test'};
 globalThis.window={parent,location:{search:'?cmsPreview=true'}};
 globalThis.document={referrer:'https://cms.example.test/editor'};
 assert.equal(previewIsAuthorized(config),true);
 const child=React.createElement('a',{href:'/contacto'},'Consultar');
 const editable=CmsEditable({config,pageRoute:'/',sectionKey:'hero',fieldPath:'cta',children:child});
 let prevented=false;editable.props.onClick({preventDefault(){prevented=true;},stopPropagation(){}});
 assert.ok(prevented);assert.deepEqual(sent[0],{message:{type:'EZE_CMS_SELECT_FIELD',site:'claudia-sanchez',pageRoute:'/',sectionKey:'hero',fieldPath:'cta'},origin:'https://cms.example.test'});
 const collectionChild=React.createElement('article',null,'Testimonio');
 globalThis.Element=class Element {};
 const collection=CmsEditableCollection({config,pageRoute:'/ejecutivos',sectionKey:'testimonios',collectionPath:'items',children:collectionChild});
 collection.props.onClick({target:null,preventDefault(){},stopPropagation(){}});
 const item=CmsEditableCollection({config,pageRoute:'/ejecutivos',sectionKey:'testimonios',collectionPath:'items',itemId:'item-1',children:collectionChild});
 item.props.onClick({target:null,preventDefault(){},stopPropagation(){}});
 assert.deepEqual(sent.slice(1),[
  {message:{type:'EZE_CMS_SELECT_COLLECTION',site:'claudia-sanchez',pageRoute:'/ejecutivos',sectionKey:'testimonios',collectionPath:'items'},origin:'https://cms.example.test'},
  {message:{type:'EZE_CMS_SELECT_COLLECTION',site:'claudia-sanchez',pageRoute:'/ejecutivos',sectionKey:'testimonios',collectionPath:'items',itemId:'item-1'},origin:'https://cms.example.test'},
 ]);
 const globalLink=CmsEditableGlobal({config,groupKey:'institutional-navbar',fieldPath:'contact',children:child});
 globalLink.props.onClick({preventDefault(){},stopPropagation(){}});
 assert.deepEqual(sent[3],{message:{type:'EZE_CMS_SELECT_GLOBAL',site:'claudia-sanchez',groupKey:'institutional-navbar',fieldPath:'contact'},origin:'https://cms.example.test'});
 globalThis.document.referrer='https://untrusted.example.test';assert.equal(previewIsAuthorized(config),false);assert.equal(CmsEditable({config,pageRoute:'/',sectionKey:'hero',fieldPath:'cta',children:child}),child);
 // Varios orígenes autorizados (CMS local y publicado): el targetOrigin es siempre el origen exacto que embebe la página.
 const {parseCmsPreviewOrigins}=await server.ssrLoadModule('/src/integration/eze-cms/cmsOrigins.ts');
 const {authorizedPreviewOrigin}=await server.ssrLoadModule('/src/integration/eze-cms/CmsEditable.tsx');
 assert.deepEqual(parseCmsPreviewOrigins(' http://localhost:5173 , https://cms.example.test,https://cms.example.test/editor,javascript:alert(1),*,https://cms.example.test'),['http://localhost:5173','https://cms.example.test']);
 assert.deepEqual(parseCmsPreviewOrigins(undefined),[]);
 const multi={...config,cmsPreviewOrigin:undefined,cmsPreviewOrigins:parseCmsPreviewOrigins('http://localhost:5173,https://cms.example.test')};
 globalThis.document.referrer='http://localhost:5173/';assert.equal(authorizedPreviewOrigin(multi),'http://localhost:5173');
 sent.length=0;CmsEditable({config:multi,pageRoute:'/diseno-de-carrera',sectionKey:'hero',fieldPath:'title',children:child}).props.onClick({preventDefault(){},stopPropagation(){}});
 assert.equal(sent[0].origin,'http://localhost:5173');
 for(const referrer of ['https://cms.example.test.evil.test/','http://localhost:5174/','https://localhost:5173/','']){globalThis.document.referrer=referrer;assert.equal(authorizedPreviewOrigin(multi),null,referrer);}
 globalThis.document.referrer='https://cms.example.test/';globalThis.window.location.search='';assert.equal(authorizedPreviewOrigin(multi),null,'Sin ?cmsPreview=true no hay modo preview');
 globalThis.window.location.search='?cmsPreview=true';globalThis.window.parent=globalThis.window;assert.equal(authorizedPreviewOrigin(multi),null,'Fuera de un iframe no hay modo preview');
 assert.equal(authorizedPreviewOrigin({...config,cmsPreviewOrigin:undefined,cmsPreviewOrigins:[]}),null,'Sin orígenes configurados no hay modo preview');
 delete globalThis.window;delete globalThis.document;delete globalThis.Element;
 const {resolveCmsLocalOnly}=await server.ssrLoadModule('/src/integration/eze-cms/cmsMode.ts');
 for(const [value,dev,expected] of [['true',false,true],[' TRUE ',false,true],['false',true,false],[undefined,true,true],[undefined,false,false],['',false,false],['1',false,false]])assert.equal(resolveCmsLocalOnly(value,dev),expected,`VITE_CMS_LOCAL_ONLY=${value} dev=${dev}`);
 console.log('OK: VITE_CMS_LOCAL_ONLY fuerza contenido local (true), Eze CMS (false) o el modo por entorno (sin definir).');
 const snap=await import('./cms-snapshot-plugin.mjs');
 for(const [value,dev] of [['true',false],[' TRUE ',false],['false',true],[undefined,true],[undefined,false],['',false],['1',false]])assert.equal(snap.resolveCmsLocalOnly(value,dev),resolveCmsLocalOnly(value,dev),'El plugin y cmsMode.ts deben decidir el mismo modo');
 const jwt=(role)=>`x.${Buffer.from(JSON.stringify({role})).toString('base64url')}.y`;
 snap.assertPublicKey('sb_publishable_abc');snap.assertPublicKey(jwt('anon'));
 for(const key of ['sb_secret_abc',jwt('service_role'),'','otra'])assert.throws(()=>snap.assertPublicKey(key),undefined,`Clave rechazada: ${key.slice(0,12)}`);
 const manifest=JSON.parse(readFileSync('src/integration/eze-cms/claudia-sanchez.manifest.json','utf8'));
 const row=(content)=>({ok:true,status:200,json:async()=>[{content,settings:{}}]});
 const indexRows=manifest.pages.flatMap(p=>p.sections.map(s=>({page_route:p.route,section_key:s.key,visible:true})));
 const calls=[];const okFetch=async(url,init)=>{const args=JSON.parse(init.body);calls.push([url.split('/rpc/')[1],args]);assert.equal(init.method,'POST');if(url.endsWith('/rpc/get_public_section_index'))return {ok:true,status:200,json:async()=>indexRows};return row({route:args.page_route??null,key:args.section_key??args.global_key});};
 const built=await snap.fetchCmsSnapshot({url:'https://demo.supabase.co/',key:'sb_publishable_abc',manifest,fetchImpl:okFetch});
 const sectionCount=manifest.pages.reduce((n,p)=>n+p.sections.length,0);
 assert.equal(Object.keys(built.sections).length,sectionCount);assert.equal(Object.keys(built.globals).length,manifest.globals.length);assert.equal(built.site,'claudia-sanchez');
 assert.ok(calls.every(([fn])=>['get_public_section_index','get_public_section','get_public_site_global'].includes(fn)),'Solo RPC públicas de lectura');
 assert.ok(!Object.keys(built.sections).some(k=>k.startsWith('/disena-tu-futuro')||k.startsWith('/newsletter')),'Sin páginas antiguas');
 assert.deepEqual(built.sections['/diseno-de-carrera::hero'],{route:'/diseno-de-carrera',key:'hero'});
 const fails=async(fetchImpl,pattern,extra={})=>assert.rejects(snap.fetchCmsSnapshot({url:'https://demo.supabase.co',key:'sb_publishable_abc',manifest,fetchImpl,attempts:2,...extra}),pattern);
 await fails(async()=>{throw new TypeError('fetch failed');},/fetch failed/);
 let serverErrors=0;await fails(async()=>{serverErrors++;return {ok:false,status:503,json:async()=>({})};},/HTTP 503/);assert.equal(serverErrors,2,'Reintenta los 5xx del índice y se detiene sin leer secciones');
 serverErrors=0;await fails(async(url,init)=>url.endsWith('/rpc/get_public_section_index')?okFetch(url,init):(serverErrors++,{ok:false,status:503,json:async()=>({})}),/HTTP 503/);assert.equal(serverErrors,(sectionCount+manifest.globals.length)*2,'Reintenta los 5xx');
 await fails(async(url,init)=>JSON.parse(init.body).section_key==='hero'?{ok:true,status:200,json:async()=>[]}:okFetch(url,init),/se esperaba 1 fila y llegaron 0/);
 await fails(async(url,init)=>JSON.parse(init.body).global_key?{ok:true,status:200,json:async()=>[{content:null}]}:okFetch(url,init),/global institutional-/);
 await fails(okFetch,/HTTPS/,{url:'http://demo.supabase.co'});await fails(okFetch,/clave secreta/,{key:'sb_secret_abc'});
 const {initialCmsState,applyRemoteContent}=await server.ssrLoadModule('/src/integration/eze-cms/useCmsSection.ts');
 const local={title:'Local',cta:{label:'Ir',href:'/x'},extra:'solo local'};
 const fromBuild=initialCmsState(local,{title:'Build',cta:{label:'Ir build'}},false);
 assert.deepEqual(fromBuild.content,{title:'Build',cta:{label:'Ir build',href:'/x'},extra:'solo local'});assert.equal(fromBuild.source,'build');
 assert.equal(initialCmsState(local,{title:'Build'},true).content,local,'En modo local se ignora el contenido del build');
 assert.equal(initialCmsState(local,null,false).content,local);assert.equal(initialCmsState(local,null,false).source,'local');
 assert.equal(applyRemoteContent(fromBuild,{...fromBuild.content,cta:{...fromBuild.content.cta}}).content,fromBuild.content,'Sin cambios se conserva el mismo objeto');
 assert.equal(applyRemoteContent(fromBuild,{...fromBuild.content,title:'Nuevo'}).content.title,'Nuevo');
 const {deliverTogether}=await server.ssrLoadModule('/src/integration/eze-cms/cmsRuntime.ts');
 const done=[];const later=(ms,v)=>new Promise(r=>setTimeout(()=>r(v),ms));
 await Promise.all([deliverTogether(later(5,'rápida')).then(v=>done.push([v,Date.now()])),deliverTogether(later(120,'lenta')).then(v=>done.push([v,Date.now()]))]);
 assert.ok(Math.abs(done[0][1]-done[1][1])<30,'Las lecturas del mismo render se entregan juntas');
 console.log('OK: contenido CMS del build (lectura pública, validación, fallo explícito, sin claves secretas), prioridad remoto > build > local y entrega conjunta.');
 console.log('OK: selección preview de campos, colecciones, items y globales; targetOrigin explícito, lista de orígenes exactos y rechazo de origen no autorizado (simulación local).');
}finally{await server.close();}

