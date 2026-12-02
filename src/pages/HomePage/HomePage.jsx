import { Fragment, useEffect, useRef } from 'react';
import { gsap, MQ, ScrollTrigger, useGSAP } from '../../utils/gsap';
import { ArticleCards } from '../../components/institutional/articles';
import { Collection, Field, SectionBlock, useSection, useSectionHidden } from '../../components/institutional/Cms';
import { content as localContent, newsletterDestination, safeHref, safeImage, validItems } from '../../components/institutional/content';
import Seo from '../../components/institutional/Seo';
import TestimonialCard, { LINKEDIN_RECOMMENDATIONS_URL, linkedInUrl } from '../../components/institutional/TestimonialCard';
import Credentials from './Credentials';
import styles from './HomePage.module.css';

/*
 * Inicio se recorre como un único relato. Tres recursos de la identidad de Claudia lo enlazan:
 * - Capas: el hero queda debajo, como un telón, mientras «Por qué conmigo» sube sobre él.
 * - Umbral: el arco (el mismo del retrato) abre los capítulos de la persona («Sobre mí») y de la conversación (Contacto).
 * - Hilo dorado: filetes y trazos que se dibujan al avanzar.
 * Entre secciones claras el color se funde en lugar de cortar. Sin movimiento (prefers-reduced-motion) todo se ve completo y estático.
 */

const ROUTE = '/';
const TESTIMONIAL_PORTRAITS = {
  'Fabián Fuentes': '/assets/claudia-sanchez/testimonials/fabian-fuentes.jpg',
  'Lucía López Sarre': '/assets/claudia-sanchez/testimonials/lucia-lopez.jpg',
  'Carlota H.': '/assets/claudia-sanchez/testimonials/carlota-h.jpg',
};
const NEW_TAB = <span className="sr-only"> (se abre en una pestaña nueva)</span>;
const isExternal = href => /^https?:\/\//i.test(href);
// Pantallas donde el hero hace de telón y el contacto se abre como un arco (en mobile, flujo natural).
const WIDE = '(min-width: 901px)';

/** Divide el título del hero en una primera línea y el resto, que se destaca en dorado. */
export function splitTitle(title = '') {
  const comma = title.indexOf(',');
  if (comma > 0) return [title.slice(0, comma + 1), title.slice(comma + 1).trim()];
  const words = title.split(' ');
  const cut = Math.min(3, Math.ceil(words.length / 2));
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}

/** Enlace editable de una sección de Inicio; los destinos externos (Calendly, Substack) se abren en otra pestaña. */
function ActionLink({ section, path, value, className, children }) {
  const fallback = localContent[ROUTE][section][path];
  const destination = safeHref(value?.href, fallback?.href || '/contacto');
  const href = section === 'articulos' && path === 'newsletter' ? newsletterDestination(destination) : destination;
  const external = isExternal(href);
  return <Field route={ROUTE} section={section} path={path}><a className={className} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
    {value?.label || fallback?.label}{children}{external && NEW_TAB}
  </a></Field>;
}

/** Título en dos tonos, como el del hero: la segunda parte va en cursiva dorada. El texto no cambia. */
function TwoTone({ text = '' }) {
  const [lead, rest] = splitTitle(text);
  return <>{lead}{rest && <>{' '}<em className={styles.titleAccent}>{rest}</em></>}</>;
}

/** Apertura de capítulo: un hilo dorado baja hasta el antetítulo y el título sube desde su máscara. */
function SectionTitle({ section, eyebrow, title, id, className = '' }) {
  return <header className={`${styles.sectionTitle} ${styles.chapter} ${className}`} data-chapter>
    <span className={styles.thread} aria-hidden="true" data-thread />
    {eyebrow && <Field route={ROUTE} section={section} path="eyebrow"><p className={styles.kicker} data-chapter-kicker>{eyebrow}</p></Field>}
    <Field route={ROUTE} section={section} path="title"><h2 id={id} className={styles.chapterTitle}><span className={styles.titleMask}><span data-chapter-title><TwoTone text={title} /></span></span></h2></Field>
  </header>;
}

function Hero() {
  const { content } = useSection(ROUTE, 'hero');
  const [lead, rest] = splitTitle(content.title);
  const image = safeImage(content.image, '/assets/claudia-sanchez/claudia-bg-hero.png');
  return <section className={styles.hero} aria-labelledby="home-hero-title" data-home-hero>
    <Field route={ROUTE} section="hero" path="image"><div className={styles.heroBackdrop} data-hero-backdrop role="img" aria-label={content.alt || 'Claudia Sánchez Urencio'} style={{ backgroundImage: `url("${image}")` }} /></Field>
    <div className={styles.heroCopy} data-hero-copy>
      {content.eyebrow && <Field route={ROUTE} section="hero" path="eyebrow"><p className={styles.heroEyebrow} data-hero-item>{content.eyebrow}</p></Field>}
      <Field route={ROUTE} section="hero" path="title"><h1 id="home-hero-title" data-hero-item><span>{lead}</span>{rest && <>{' '}<em>{rest}</em></>}</h1></Field>
      <div className={styles.heroIntro} data-hero-item>
        <Field route={ROUTE} section="hero" path="paragraph1"><p>{content.paragraph1}</p></Field>
      </div>
      <div className={styles.heroActions} data-hero-item>
        <ActionLink section="hero" path="cta" value={content.cta} className={`editorial-button is-gold ${styles.heroPrimary}`} />
        <ActionLink section="hero" path="secondaryCta" value={content.secondaryCta} className={`editorial-button is-outline ${styles.heroSecondary}`} />
      </div>
    </div>
    {/* Velo que apaga el hero mientras «Por qué conmigo» sube sobre él. */}
    <div className={styles.heroShade} aria-hidden="true" data-hero-shade />
  </section>;
}

const REASON_ICONS = [
  // Carreras largas: un camino que continúa.
  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 46c8 0 10-10 18-10s10 10 18 10 8-12 8-12" /><path d="M10 28c8 0 10-10 18-10s10 10 18 10" opacity=".55" /><circle cx="54" cy="34" r="3" /></svg>,
  // Ecosistema: varias miradas que se cruzan.
  <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="25" cy="25" r="12" /><circle cx="39" cy="25" r="12" /><circle cx="25" cy="39" r="12" /><circle cx="39" cy="39" r="12" /></svg>,
  // Visión internacional.
  <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="20" /><path d="M12 32h40M32 12c-7 6-10 13-10 20s3 14 10 20M32 12c7 6 10 13 10 20s-3 14-10 20" /></svg>,
];

function WhyMe() {
  const { content } = useSection(ROUTE, 'por-que-conmigo');
  const items = validItems(content.items);
  // Introducción fija a la izquierda (desktop) y razones que se encienden una a una al avanzar: el número en trazo
  // se rellena, el filete dorado se completa y el ícono se dibuja. Al volver hacia arriba se apagan.
  return <section id="por-que-conmigo" className={`${styles.section} ${styles.approach} ${styles.why}`} aria-labelledby="why-title" data-tone="dark" data-why>
    <div className={`${styles.approachArcs} ${styles.approachArcsLeft}`} aria-hidden="true" data-why-arc />
    <div className={`${styles.approachArcs} ${styles.approachArcsRight}`} aria-hidden="true" data-why-arc />
    <div className={`${styles.container} ${styles.whyLayout}`}>
      <div className={styles.whyIntro}>
        <Field route={ROUTE} section="por-que-conmigo" path="title"><h2 id="why-title" className={styles.whyTitle}><span className={styles.whyMask}><span data-why-title><TwoTone text={content.title} /></span></span></h2></Field>
        <span className={styles.whyLine} aria-hidden="true" data-why-line />
        <Field route={ROUTE} section="por-que-conmigo" path="paragraph1"><p className={styles.whyLead} data-why-lead>{content.paragraph1}</p></Field>
      </div>
      <Collection route={ROUTE} section="por-que-conmigo" path="items"><ol className={styles.whyList}>{items.map((item, index) => <Collection key={item._id} route={ROUTE} section="por-que-conmigo" path="items" itemId={item._id}><li className={styles.whyItem} data-why-item>
        <span className={styles.whyRule} aria-hidden="true"><span className={styles.whyFill} data-why-fill /></span>
        <div className={styles.whyRow}>
          <span className={styles.whyNumber} aria-hidden="true" data-why-number>{String(index + 1).padStart(2, '0')}</span>
          <div className={styles.whyBody} data-why-content>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
          <div className={styles.whyIcon}>{REASON_ICONS[index % REASON_ICONS.length]}</div>
        </div>
      </li></Collection>)}</ol></Collection>
    </div>
  </section>;
}

function About({ stats }) {
  const { content } = useSection(ROUTE, 'sobre-mi');
  const image = safeImage(content.image, '/assets/claudia-sanchez/claudia-sobre-mi.jpg');
  // Presentación: antetítulo, título, tres párrafos que se leen como un solo relato y, al pie, las credenciales.
  // Las cifras de trayectoria son el último tramo del relato; el retrato queda fijo mientras se lee (desktop y tablet).
  const field = (path, node) => <Field route={ROUTE} section="sobre-mi" path={path}>{node}</Field>;
  // Cada credencial (separadas por «·») se mantiene entera: si no caben juntas, el salto cae entre ellas.
  const credentials = String(content.credentials || '').split(' · ');
  return <section id="sobre-mi" className={`${styles.section} ${styles.about}`} aria-labelledby="about-title" data-about>
    {/* Umbral: la sección entra como un arco que se levanta sobre «Por qué conmigo», con su eco en trazo dorado. */}
    <div className={styles.aboutThreshold} aria-hidden="true" data-about-threshold><span className={styles.aboutThresholdLine} data-about-line /></div>
    <div className={`${styles.container} ${styles.aboutLayout}`}>
      <div className={styles.aboutMedia} data-about-media>
        <span className={styles.aboutArch} aria-hidden="true" data-about-arch />
        {field('image', <img className={styles.aboutPhoto} src={image} alt={content.alt || 'Claudia Sánchez Urencio'} width="1122" height="1402" loading="lazy" decoding="async" data-about-photo />)}
      </div>
      <div className={styles.aboutCopy}>
        <header data-reveal>
          {content.eyebrow && field('eyebrow', <p className={styles.kicker}>{content.eyebrow}</p>)}
          {field('title', <h2 id="about-title" className={styles.aboutTitle}><TwoTone text={content.title} /></h2>)}
        </header>
        <div className={styles.aboutStory} data-reveal>
          {content.paragraph1 && field('paragraph1', <p>{content.paragraph1}</p>)}
          {content.paragraph2 && field('paragraph2', <p>{content.paragraph2}</p>)}
          {content.paragraph3 && field('paragraph3', <p>{content.paragraph3}</p>)}
        </div>
        {content.credentials && field('credentials', <p className={styles.aboutCredentials} data-reveal>{credentials.map((item, index) => <Fragment key={index}>{index > 0 && ' '}<span>{item}{index < credentials.length - 1 && '\u00a0·'}</span></Fragment>)}</p>)}
        {stats}
      </div>
    </div>
  </section>;
}

/**
 * Cifras de trayectoria (sección «resultados» de Eze CMS, sin cambios en sus campos). Se muestran dentro de Sobre mí,
 * como respaldo del relato; solo si Sobre mí está oculta en el CMS aparecen como sección propia.
 */
function Results({ embedded = false }) {
  const { content } = useSection(ROUTE, 'resultados');
  const metrics = validItems(content.items);
  const Heading = embedded ? 'h3' : 'h2';
  const field = (path, node) => <Field route={ROUTE} section="resultados" path={path}>{node}</Field>;
  const stats = <div id={embedded ? 'resultados' : undefined} className={styles.aboutStats} data-stats>
    <span className={styles.aboutStatsRule} aria-hidden="true" data-stats-rule />
    <header className={styles.aboutStatsHead} data-stats-head>
      {content.eyebrow && field('eyebrow', <p className={styles.kicker}>{content.eyebrow}</p>)}
      {content.title && field('title', <Heading id="results-title" className={styles.aboutStatsTitle}>{content.title}</Heading>)}
    </header>
    <Collection route={ROUTE} section="resultados" path="items"><ul className={styles.aboutMetrics} aria-labelledby={content.title ? 'results-title' : undefined}>{metrics.map(item => <Collection key={item._id} route={ROUTE} section="resultados" path="items" itemId={item._id}><li className={styles.aboutMetric} data-stats-item>
      {/* La cifra visible se anima al llegar; los lectores de pantalla leen siempre el valor final. */}
      <strong><span className="sr-only">{item.value}</span><span aria-hidden="true" data-count={item.value}>{item.value}</span></strong>
      <span>{item.label}</span>
    </li></Collection>)}</ul></Collection>
  </div>;
  if (embedded) return stats;
  return <section id="resultados" className={`${styles.section} ${styles.about}`} aria-labelledby="results-title"><div className={styles.container}>{stats}</div></section>;
}

function AboutAndResults() {
  const aboutHidden = useSectionHidden(ROUTE, 'sobre-mi');
  const results = embedded => <SectionBlock route={ROUTE} section="resultados"><Results embedded={embedded} /></SectionBlock>;
  if (aboutHidden) return results(false);
  return <SectionBlock route={ROUTE} section="sobre-mi"><About stats={results(true)} /></SectionBlock>;
}

function Moments() {
  const { content } = useSection(ROUTE, 'momentos');
  const items = validItems(content.items);
  // Mazo de situaciones: cada tarjeta se apila sobre la anterior y deja a la vista su franja (número y programa),
  // de modo que al final del recorrido queda un índice de los seis caminos. Cada tarjeta entera es el enlace.
  return <section id="momentos" className={`${styles.section} ${styles.moments}`} aria-labelledby="moments-title" data-moments>
    <div className={`${styles.container} ${styles.momentsLayout}`} style={{ '--n': items.length }}>
      <header className={`${styles.momentsIntro} ${styles.chapter}`} data-chapter>
        <span className={styles.thread} aria-hidden="true" data-thread />
        <Field route={ROUTE} section="momentos" path="title"><h2 id="moments-title" className={styles.momentsTitle}><span className={styles.titleMask}><span data-chapter-title><TwoTone text={content.title} /></span></span></h2></Field>
        <span className={styles.momentsLine} aria-hidden="true" data-moments-line />
      </header>
      <Collection route={ROUTE} section="momentos" path="items"><ol className={styles.momentDeck} data-moment-deck>{items.map((item, index) => <Collection key={item._id} route={ROUTE} section="momentos" path="items" itemId={item._id}><li className={styles.momentSlot} style={{ '--i': index }} data-moment>
        <a className={styles.momentCard} href={safeHref(item.href, '/contacto')} data-moment-card>
          <span className={styles.momentHead}>
            <span className={styles.momentIndex} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <span className={styles.momentLabel}>{item.label}</span>
            <span className={styles.momentArrow} aria-hidden="true">→</span>
          </span>
          <span className={styles.momentQuote} data-moment-quote>“{item.quote}”</span>
        </a>
      </li></Collection>)}</ol></Collection>
    </div>
  </section>;
}

function Testimonials() {
  const { content } = useSection(ROUTE, 'testimonios');
  const items = validItems(content.items);
  const closingUrl = linkedInUrl(content.closingLink?.href) || LINKEDIN_RECOMMENDATIONS_URL;
  return <section id="testimonios" className={`${styles.section} ${styles.testimonials} ${styles.homeTestimonials}`} aria-labelledby="testimonials-title"><div className={styles.container}>
    <div className={`${styles.testimonialsHead} ${styles.homeTestimonialsHead}`}><SectionTitle section="testimonios" eyebrow={content.eyebrow} title={content.title} id="testimonials-title" /></div>
    <Collection route={ROUTE} section="testimonios" path="items"><div className={styles.testimonialGrid}>{items.map((item, index) => {
      const portrait = safeImage(item.image, TESTIMONIAL_PORTRAITS[item.author] || '');
      // Sin URL directa de la recomendación no se muestra el botón (no se usa la página general como sustituto).
      const source = linkedInUrl(item.linkedinUrl);
      return <TestimonialCard key={item._id} route={ROUTE} item={item} index={index} portrait={portrait} source={source} reveal />;
    })}</div></Collection>
    <div className={styles.testimonialClosing} data-reveal>
      <div className={styles.closingRule} aria-hidden="true" data-closing-rule />
      <div className={styles.closingCopy}>
        <Field route={ROUTE} section="testimonios" path="closingTitle"><h3>{content.closingTitle}</h3></Field>
      </div>
      <Field route={ROUTE} section="testimonios" path="closingLink"><a className={styles.closingLink} href={closingUrl} target="_blank" rel="noopener noreferrer">{content.closingLink?.label || localContent[ROUTE].testimonios.closingLink.label}<span aria-hidden="true"> ↗</span>{NEW_TAB}</a></Field>
    </div>
  </div></section>;
}

function Articles() {
  const { content } = useSection(ROUTE, 'articulos');
  return <section id="articulos" className={`${styles.section} ${styles.articles} ${styles.homeArticles}`} aria-labelledby="articles-title"><div className={styles.container}>
    <div className={styles.articlesIntro}><SectionTitle section="articulos" eyebrow={content.eyebrow} title={content.title} id="articles-title" /><div className={styles.articlesCopy} data-reveal><Field route={ROUTE} section="articulos" path="paragraph1"><p>{content.paragraph1}</p></Field></div></div>
    <div className={styles.articleFeed} data-reveal><ArticleCards limit={3} /></div>
    <div className={styles.articlesAction} data-reveal>
      <ActionLink section="articulos" path="cta" value={content.cta} className="editorial-button" />
      <ActionLink section="articulos" path="newsletter" value={content.newsletter} className={styles.newsletterLink}><span aria-hidden="true"> ↗</span></ActionLink>
    </div>
  </div></section>;
}

function Contact() {
  const { content } = useSection(ROUTE, 'contacto');
  const background = safeImage(content.image, '/assets/claudia-sanchez/claudia-bg-contacto.png');
  // Último umbral: la fotografía se abre como un arco que se ensancha hasta la cúpula de la sección.
  return <section id="contacto" className={`${styles.section} ${styles.contact} ${styles.homeContact}`} aria-labelledby="contact-title" data-home-contact>
    <Field route={ROUTE} section="contacto" path="image"><div className={styles.contactBackdrop} aria-hidden="true" data-contact-backdrop style={{ backgroundImage: `url("${background}")` }} /></Field>
    <div className={`${styles.container} ${styles.contactInner}`}>
      <div className={styles.contactMark} aria-hidden="true" data-contact-mark />
      <div className={`${styles.contactContent} ${styles.homeContactContent}`}>
        <Field route={ROUTE} section="contacto" path="title"><h2 id="contact-title" data-reveal><TwoTone text={content.title} /></h2></Field>
        <div className={`${styles.contactCopy} ${styles.homeContactCopy}`} data-reveal><Field route={ROUTE} section="contacto" path="paragraph1"><p>{content.paragraph1}</p></Field></div>
        <div data-reveal><ActionLink section="contacto" path="cta" value={content.cta} className="editorial-button" /></div>
      </div>
    </div>
  </section>;
}

/* ── Coreografía con scroll ───────────────────────────────────────────
   Cada función recibe el selector acotado a Inicio y tolera secciones ausentes (ocultas en Eze CMS). */

/** Aperturas de capítulo: el hilo dorado baja, aparece el antetítulo y el título sube desde su máscara. */
function chapterMotion(q) {
  q('[data-chapter]').forEach(chapter => {
    const opening = gsap.timeline({ scrollTrigger: { trigger: chapter, start: 'top 85%', once: true }, defaults: { ease: 'power3.out' } });
    const thread = chapter.querySelector('[data-thread]');
    const kicker = chapter.querySelector('[data-chapter-kicker]');
    const title = chapter.querySelector('[data-chapter-title]');
    if (thread) opening.from(thread, { scaleY: 0, transformOrigin: 'center top', duration: .9, ease: 'power2.inOut' }, 0);
    if (kicker) opening.from(kicker, { opacity: 0, y: 12, duration: .7 }, .35);
    if (title) opening.from(title, { yPercent: 105, duration: 1.05, ease: 'power4.out' }, .45);
  });
}

/** Telón: en pantallas anchas el hero queda fijo (sticky en CSS) y se apaga mientras «Por qué conmigo» lo cubre. */
function heroMotion(q, wide) {
  const hero = q('[data-home-hero]')[0];
  if (!hero) return;
  gsap.to(q('[data-hero-backdrop]'), { backgroundPositionY: '52%', ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .5 } });
  const why = q('[data-why]')[0];
  if (!wide || !why) return;
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: why, start: 'top bottom', end: 'top top', scrub: .3 } })
    .to(q('[data-hero-shade]'), { opacity: .72 }, 0)
    .to(q('[data-hero-copy]'), { yPercent: -12, opacity: .3 }, 0);
}

/** «Por qué conmigo»: entrada de la introducción y razones que se encienden en secuencia (progresión). */
function whyMotion(q, wide) {
  const why = q('[data-why]')[0];
  if (!why) return;
  const part = selector => why.querySelectorAll(selector);
  gsap.timeline({ scrollTrigger: { trigger: why, start: 'top 72%', once: true }, defaults: { ease: 'power3.out' } })
    .from(part('[data-why-title]'), { yPercent: 105, duration: 1.05, ease: 'power4.out' }, 0)
    .from(part('[data-why-line]'), { scaleX: 0, transformOrigin: 'left center', duration: .8, ease: 'power2.inOut' }, .3)
    .from(part('[data-why-lead]'), { opacity: 0, y: 20, duration: .85 }, .45);
  part('[data-why-item]').forEach(item => {
    const strokes = [...item.querySelectorAll('svg path, svg circle')];
    strokes.forEach(stroke => { const length = stroke.getTotalLength(); gsap.set(stroke, { strokeDasharray: length, strokeDashoffset: length }); });
    const content = item.querySelector('[data-why-content]');
    const fill = item.querySelector('[data-why-fill]');
    const number = item.querySelector('[data-why-number]');
    gsap.set(content, { opacity: .34 });
    gsap.set(fill, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set(number, { color: 'rgba(213, 166, 74, 0)' });
    const light = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } })
      .to(content, { opacity: 1, duration: .6 }, 0)
      .to(fill, { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, 0)
      .to(number, { color: 'rgba(213, 166, 74, 1)', duration: .8 }, .1)
      .to(strokes, { strokeDashoffset: 0, duration: 1.3, stagger: .1, ease: 'power2.inOut' }, .15);
    // Hasta el final de la página: una vez encendida, la razón sigue encendida; solo se apaga al volver arriba.
    ScrollTrigger.create({ trigger: item, start: wide ? 'top 66%' : 'top 82%', end: 'max', animation: light, toggleActions: 'play none none reverse' });
  });
  gsap.to(part('[data-why-arc]'), { yPercent: -14, ease: 'none', scrollTrigger: { trigger: why, start: 'top bottom', end: 'bottom top', scrub: .6 } });
}

/** Cuenta una cifra («2,000+», «500+», «100%») desde cero hasta su valor, sin cambiar su formato. Devuelve la restauración. */
function countUp(element) {
  const node = element.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE) return () => {};
  const match = /^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(node.nodeValue.trim());
  if (!match) return () => {};
  const [, prefix, digits, suffix] = match;
  const target = Number(digits.replace(/,/g, ''));
  const decimals = (digits.split('.')[1] || '').length;
  const format = value => prefix + (digits.includes(',') ? Math.round(value).toLocaleString('en-US') : value.toFixed(decimals)) + suffix;
  // El valor final se toma del atributo que mantiene React: si el CMS lo cambia, se respeta el nuevo.
  const finalValue = () => element.dataset.count ?? node.nodeValue;
  const state = { value: 0 };
  node.nodeValue = format(0);
  gsap.to(state, {
    value: target, duration: 1.8, ease: 'power3.out',
    scrollTrigger: { trigger: element, start: 'top bottom', once: true },
    onUpdate: () => { node.nodeValue = format(state.value); },
    onComplete: () => { node.nodeValue = finalValue(); },
  });
  return () => { node.nodeValue = finalValue(); };
}

/** Sobre mí: el arco se levanta, el retrato sube dentro de su marco y las cifras cierran el relato. */
function aboutMotion(q) {
  const about = q('[data-about]')[0];
  if (about) {
    gsap.fromTo(about.querySelector('[data-about-threshold]'), { scaleY: .3 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: about, start: 'top bottom', end: 'top 50%', scrub: .4 } });
    gsap.fromTo(about.querySelector('[data-about-line]'), { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: about, start: 'top 95%', toggleActions: 'play none none reverse' } });
    const media = about.querySelector('[data-about-media]');
    const arch = about.querySelector('[data-about-arch]');
    const photo = about.querySelector('[data-about-photo]');
    if (media && photo) {
      // El contorno dorado nace pegado al retrato y se desplaza hasta su lugar, como en la composición estática.
      const offset = arch ? Math.abs(parseFloat(getComputedStyle(arch).left)) || 0 : 0;
      const portrait = gsap.timeline({ scrollTrigger: { trigger: media, start: 'top 80%', once: true } })
        .fromTo(photo, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut' }, 0);
      // Centrado (celulares): el contorno rodea la foto por igual y sube a su lugar; al costado, llega en diagonal.
      const centered = arch && parseFloat(getComputedStyle(arch).right) < 0;
      if (arch) portrait.from(arch, centered ? { y: offset * 1.6, opacity: 0, duration: 1.1, ease: 'power3.out' } : { x: offset, y: offset, opacity: 0, duration: 1.1, ease: 'power3.out' }, .6);
    }
  }
  const stats = q('[data-stats]')[0];
  if (!stats) return () => {};
  const enter = { trigger: stats, start: 'top 86%', once: true };
  gsap.from(stats.querySelector('[data-stats-rule]'), { scaleX: 0, transformOrigin: 'left center', duration: 1.3, ease: 'power2.inOut', scrollTrigger: enter });
  gsap.from(stats.querySelectorAll('[data-stats-head], [data-stats-item]'), { opacity: 0, y: 18, duration: .8, stagger: .12, ease: 'power3.out', delay: .2, scrollTrigger: { ...enter } });
  const restore = [...stats.querySelectorAll('[data-count]')].map(countUp);
  return () => restore.forEach(fn => fn());
}

/**
 * «¿En qué momento estás?»: las tarjetas se apilan solas (sticky en CSS). Aquí solo se da profundidad:
 * la tarjeta que queda debajo se aleja apenas y su frase se atenúa a medida que la siguiente la cubre.
 * Se calcula con las posiciones reales en pantalla (fiable con elementos sticky). Devuelve la restauración.
 */
function momentsMotion(q) {
  const section = q('[data-moments]')[0];
  if (!section) return () => {};
  const line = section.querySelector('[data-moments-line]');
  if (line) gsap.from(line, { scaleX: 0, transformOrigin: 'left center', duration: 1.1, ease: 'power2.inOut', scrollTrigger: { trigger: section, start: 'top 72%', once: true } });
  const deck = section.querySelector('[data-moment-deck]');
  const layers = deck ? [...deck.querySelectorAll('[data-moment]')].map(slot => ({ slot, card: slot.querySelector('[data-moment-card]'), quote: slot.querySelector('[data-moment-quote]'), stick: 0 })) : [];
  if (layers.length < 2) return () => {};
  const measure = () => layers.forEach(layer => { layer.stick = parseFloat(getComputedStyle(layer.slot).top) || 0; });
  const update = () => {
    layers.forEach((layer, index) => {
      const next = layers[index + 1];
      if (!next || !layer.card) return;
      // Proporción de la tarjeta ya cubierta por la siguiente: mientras no la toca, se lee entera.
      const own = layer.slot.getBoundingClientRect();
      const step = Math.max(0, next.stick - layer.stick);
      const progress = gsap.utils.clamp(0, 1, (own.bottom - next.slot.getBoundingClientRect().top) / Math.max(1, own.height - step));
      layer.card.style.transform = progress ? `scale(${1 - .035 * progress})` : '';
      if (layer.quote) layer.quote.style.opacity = progress ? String(1 - .72 * progress) : '';
    });
  };
  measure();
  ScrollTrigger.create({ trigger: deck, start: 'top bottom', end: 'bottom top', onUpdate: update, onRefresh: () => { measure(); update(); } });
  update();
  return () => layers.forEach(({ card, quote }) => { if (card) card.style.transform = ''; if (quote) quote.style.opacity = ''; });
}

/** Radio vertical (px) de la cúpula de una sección, leído de su border-radius. */
function domeRadius(element) {
  const [horizontal, vertical] = getComputedStyle(element).borderTopLeftRadius.split(' ');
  return parseFloat(vertical ?? horizontal) || 0;
}

/** Cierre: filete de los testimonios y apertura del contacto (arco que se ensancha hasta la cúpula). */
function closingMotion(q, wide) {
  const rule = q('[data-closing-rule]')[0];
  if (rule) gsap.from(rule, { scaleX: 0, transformOrigin: 'left center', duration: 1.1, ease: 'power2.inOut', scrollTrigger: { trigger: rule, start: 'top 90%', once: true } });
  const contact = q('[data-home-contact]')[0];
  if (!contact) return;
  const mark = contact.querySelector('[data-contact-mark]');
  // El hilo dorado baja hasta el título.
  if (mark) gsap.from(mark, { scaleY: 0, transformOrigin: 'center top', duration: 1.1, ease: 'power2.inOut', scrollTrigger: { trigger: contact, start: 'top 70%', once: true } });
  const backdrop = contact.querySelector('[data-contact-backdrop]');
  if (!wide || !backdrop) return;
  const shape = (side, rx, ry) => `inset(0px ${side}px 0px ${side}px round ${rx}px ${rx}px 0px 0px / ${ry}px ${ry}px 0px 0px)`;
  const closed = () => { const width = contact.clientWidth, side = width * .3, radius = (width - side * 2) / 2; return shape(side, radius, radius); };
  const open = () => shape(0, contact.clientWidth / 2, domeRadius(contact));
  gsap.fromTo(backdrop, { clipPath: closed, scale: 1.08 }, { clipPath: open, scale: 1, ease: 'none', scrollTrigger: { trigger: contact, start: 'top bottom', end: 'top 25%', scrub: .6, invalidateOnRefresh: true } });
}

export default function HomePage() {
  const root = useRef(null);
  useGSAP(() => {
    const q = gsap.utils.selector(root.current);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const header = document.querySelector('.institutional.is-home .institutional-header');
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from(header, { opacity: 0, y: -12, duration: .7 }, .05)
        .from(q('[data-hero-backdrop]'), { opacity: 0, scale: 1.025, duration: 1.35, ease: 'power2.out' }, .05)
        .from(q('[data-hero-item]'), { opacity: 0, y: 22, duration: .85, stagger: .12 }, .28);
      q('[data-reveal]').forEach(element => gsap.from(element, { opacity: 0, y: 26, duration: .85, ease: 'power3.out', scrollTrigger: { trigger: element, start: 'top 88%', once: true } }));
    });
    mm.add({ motion: MQ.motion, wide: WIDE }, context => {
      const { motion, wide } = context.conditions;
      if (!motion) return undefined;
      chapterMotion(q);
      heroMotion(q, wide);
      whyMotion(q, wide);
      const restoreCounters = aboutMotion(q);
      const restoreDeck = momentsMotion(q);
      closingMotion(q, wide);
      return () => { restoreCounters(); restoreDeck(); };
    });
    return () => mm.revert();
  }, { scope: root });

  // Los artículos llegan después del primer render: si cambia la altura de Inicio, se recalculan los puntos del scroll.
  useEffect(() => {
    const element = root.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    let height = element.offsetHeight, frame = 0;
    const observer = new ResizeObserver(() => {
      if (Math.abs(element.offsetHeight - height) < 2) return;
      height = element.offsetHeight;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const block = (section, node) => <SectionBlock route={ROUTE} section={section}>{node}</SectionBlock>;
  return <div className={styles.home} ref={root}><Seo route={ROUTE} />
    <div className={styles.opening}>
      {block('hero', <Hero />)}
      {block('por-que-conmigo', <WhyMe />)}
    </div>
    <AboutAndResults />
    <Credentials />
    {block('momentos', <Moments />)}
    {block('testimonios', <Testimonials />)}
    {block('articulos', <Articles />)}
    {block('contacto', <Contact />)}
  </div>;
}
