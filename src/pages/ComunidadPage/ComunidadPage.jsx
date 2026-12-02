import { Fragment, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, MQ, ScrollTrigger, useGSAP } from '../../utils/gsap';
import { contactCtaHref } from '../../utils/safeUrl';
import { CmsLink, Collection, Field, SectionBlock, useSection } from '../../components/institutional/Cms';
import { safeHref, validItems } from '../../components/institutional/content';
import Seo from '../../components/institutional/Seo';
import { choreograph, trackHeader } from '../EjecutivosPage/motion';
import { pad, sentences, Words } from '../EjecutivosPage/editorial';
import ej from '../EjecutivosPage/EjecutivosPage.module.css';
import { Constellation, Immersion, PairMark } from './marks';
import { glyphMotion, heroMotion } from './motion';
import styles from './ComunidadPage.module.css';

/*
 * Comunidad usa el sistema editorial de Ejecutivos (estilos, hilo dorado, cúpulas entre capítulos, cierre y coreografía)
 * con una apertura propia, más cálida: marfil y lavanda en lugar del azul profundo.
 * - El hero se compone con una constelación abstracta (marks.jsx): trayectorias individuales que se acercan a un punto
 *   de encuentro. El hilo dorado nace bajo «otros.» y apunta hacia ella. Su movimiento es propio (motion.js).
 * - Las dos experiencias forman un solo recorrido: el mismo hilo las atraviesa y cada una conserva la misma lectura
 *   (nombre → frase → a quién → qué resuelve → cómo → resultado → botón) para poder compararlas.
 * - Cada una lleva un detalle del mismo lenguaje: LifePlacement, dos círculos que se superponen; el retiro, anillos
 *   finos con dos puntos en órbita lenta.
 * - Sin movimiento (prefers-reduced-motion) todo se ve completo y estático.
 */

const ROUTE = '/comunidad-y-experiencias';
const THEMES = ['light', 'dark'];
const CHAPTERS = ['hero', 'experiencias', 'experience-conscious-leadership', 'contacto'];
const field = (section, path, node) => <Field route={ROUTE} section={section} path={path}>{node}</Field>;
const contactHref = (href, service) => contactCtaHref(safeHref(href, '/contacto'), 'comunidad', service);

/* ── 1 · Presentación ─────────────────────────────────────────────────── */

// El hero lleva data-cs-hero (no data-ej-hero): su movimiento es propio, porque el de Ejecutivos espera un retrato y arcos.
function Hero() {
  const { content: c } = useSection(ROUTE, 'hero');
  return <section id="hero" className={styles.hero} aria-labelledby="cs-hero-title" data-cs-hero>
    <div className={`${ej.container} ${styles.heroInner}`}>
      <div className={styles.heroCopy} data-hero-copy>
        {c.eyebrow && field('hero', 'eyebrow', <p className={ej.eyebrow} data-hero-in>{c.eyebrow}</p>)}
        {field('hero', 'title', <h1 id="cs-hero-title" className={styles.heroTitle}><Words text={c.title} thread accentClass={styles.anchor} /></h1>)}
        {c.paragraph1 && field('hero', 'paragraph1', <p className={styles.heroLead} data-hero-in>{c.paragraph1}</p>)}
        {c.paragraph2 && field('hero', 'paragraph2', <p className={styles.heroNote} data-hero-in>{c.paragraph2}</p>)}
        <div className={styles.heroActions} data-hero-in>
          <CmsLink route={ROUTE} section="hero" path="cta" value={c.cta} className="editorial-button is-down" />
        </div>
      </div>
      <div className={styles.heroVisual} data-hero-visual>
        <Constellation />
      </div>
    </div>
  </section>;
}

/* ── 2 · Experiencias ─────────────────────────────────────────────────── */

/** Una parada del recorrido: un apartado de la experiencia con su etiqueta común. */
function Stop({ name, label, className = '', mid = false, children }) {
  return <div className={`${ej.pRow} ${mid ? styles.stopMid : ''} ${className}`} data-facet data-station>
    {label && field('experiencias', name, <h4 className={ej.facetLabel}>{label}</h4>)}
    {children}
  </div>;
}

function Experience({ item, index, labels }) {
  const theme = THEMES[index % THEMES.length];
  const dark = theme === 'dark';
  const Glyph = dark ? Immersion : PairMark;
  const id = `experience-${item._id}`;
  const text = (name, value) => value && <Stop name={name} label={labels[name]} mid><p className={ej.facetText}>{value}</p></Stop>;
  return <Collection route={ROUTE} section="experiencias" path="items" itemId={item._id}>
    <article id={id} className={`${ej.program} ${styles.experience} ${index > 0 ? ej.domed : ''}`} data-theme={theme} data-tone={dark ? 'dark' : undefined} data-dome={index > 0 || undefined} aria-labelledby={`${id}-title`} data-program>
      <div className={`${ej.container} ${ej.programGrid}`}>
        <div className={ej.trail} aria-hidden="true">
          <span className={ej.trailLine} data-trail-line><span className={ej.trailFill} data-trail-fill /></span>
          <span className={ej.trailNode}><span>{pad(index + 1)}</span></span>
        </div>
        <header className={`${ej.programHead} ${styles.head}`} data-program-head>
          <p className={`${ej.programKicker} ${styles.kicker}`} aria-hidden="true"><span className={ej.programNumber}>{pad(index + 1)}</span></p>
          <h3 id={`${id}-title`} className={ej.programTitle}>{item.title}</h3>
          {item.intro && <p className={`${ej.programIntro} ${styles.intro}`}>{sentences(item.intro).map((line, n) => <Fragment key={n}>{n > 0 && ' '}<span className={styles.introLine}>{line}</span></Fragment>)}</p>}
          <Glyph className={styles.glyph} />
        </header>
        {text('audienceLabel', item.audience)}
        {text('solvesLabel', item.solves)}
        {text('approachLabel', item.approach)}
        {(item.result || item.ctaLabel) && <Stop name="resultLabel" label={item.result && labels.resultLabel} className={ej.pResult}><div>
          {item.result && <p className={ej.resultText}>{item.result}</p>}
          {item.ctaLabel && <a className={`editorial-button ${ej.programCta}`} href={contactHref(item.ctaHref, item._id)}>{item.ctaLabel}</a>}
        </div></Stop>}
      </div>
    </article>
  </Collection>;
}

function Experiences() {
  const { content: c } = useSection(ROUTE, 'experiencias');
  const items = validItems(c.items);
  return <section id="experiencias" className={`${ej.programs} ${ej.domed} ${styles.experiences}`} data-dome aria-labelledby="cs-experiences-title">
    <div className={`${ej.container} ${ej.programGrid}`}>
      <header className={styles.experiencesHead} data-reveal>
        {c.eyebrow && field('experiencias', 'eyebrow', <p className={ej.eyebrow}>{c.eyebrow}</p>)}
        {field('experiencias', 'title', <h2 id="cs-experiences-title" className={`${ej.sectionTitle} ${styles.experiencesTitle}`}>{c.title}</h2>)}
      </header>
    </div>
    <Collection route={ROUTE} section="experiencias" path="items"><div>
      {items.map((item, index) => <Experience key={item._id} item={item} index={index} labels={c} />)}
    </div></Collection>
  </section>;
}

/* ── 3 · Contacto ─────────────────────────────────────────────────────── */

function Closing() {
  const { content: c } = useSection(ROUTE, 'contacto');
  return <section id="contacto" className={`${ej.closing} ${ej.domed}`} data-dome aria-labelledby="cs-closing-title" data-ej-closing>
    <div className={ej.closingSky} aria-hidden="true">
      <span className={ej.closingThread} data-closing-thread />
      {[0, 1, 2, 3].map(ring => <span key={ring} className={ej.closingRing} style={{ '--r': ring }} data-closing-ring />)}
      <span className={ej.closingGlow} data-closing-glow />
    </div>
    <div className={`${ej.container} ${ej.closingInner}`}>
      {c.eyebrow && field('contacto', 'eyebrow', <p className={`${ej.eyebrow} ${styles.closingEyebrow}`} data-closing-in>{c.eyebrow}</p>)}
      {field('contacto', 'title', <h2 id="cs-closing-title" className={`${ej.closingTitle} ${styles.closingTitle}`}><Words text={c.title} /></h2>)}
      {c.paragraph1 && field('contacto', 'paragraph1', <p className={ej.closingText} data-closing-in>{c.paragraph1}</p>)}
      {c.cta && <div className={ej.closingAction} data-closing-in>{field('contacto', 'cta', <a className="editorial-button" href={contactHref(c.cta.href)} data-magnetic>{c.cta.label}</a>)}</div>}
    </div>
  </section>;
}

/* ── Página ───────────────────────────────────────────────────────────── */

export default function ComunidadPage() {
  const root = useRef(null);
  const { hash } = useLocation();
  useEffect(() => trackHeader(root.current), []);

  // Botón del hero: desplazamiento suave solo para los enlaces internos; con movimiento reducido el salto es directo.
  useEffect(() => {
    const element = root.current;
    if (!element || !window.matchMedia(MQ.motion).matches) return undefined;
    const html = document.documentElement;
    let timer = 0;
    const restore = () => { html.style.scrollBehavior = ''; };
    const onClick = event => {
      if (!event.target.closest?.('a[href^="#"]')) return;
      html.style.scrollBehavior = 'smooth';
      window.clearTimeout(timer);
      timer = window.setTimeout(restore, 1600);
    };
    element.addEventListener('click', onClick, true);
    return () => { element.removeEventListener('click', onClick, true); window.clearTimeout(timer); restore(); };
  }, []);

  // Llegada con ancla (Inicio enlaza a #experience-lifeplacement): salto directo, repetido tras el refresh inicial
  // de ScrollTrigger, y la estación de la experiencia se enciende un instante.
  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (!target || !root.current?.contains(target)) return undefined;
    const go = () => target.scrollIntoView({ behavior: 'instant', block: 'start' });
    const onRefresh = () => requestAnimationFrame(go);
    go();
    if (target.matches('article')) target.setAttribute('data-arrived', '');
    ScrollTrigger.addEventListener('refresh', onRefresh);
    const stop = window.setTimeout(() => { ScrollTrigger.removeEventListener('refresh', onRefresh); target.removeAttribute('data-arrived'); }, 2400);
    return () => { window.clearTimeout(stop); ScrollTrigger.removeEventListener('refresh', onRefresh); };
    // Solo al montar: los clics dentro de la página usan la navegación nativa por ancla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ motion: MQ.motion, wide: '(min-width: 961px)', fine: MQ.fine }, context => {
      if (!context.conditions.motion) return undefined;
      const cleanups = [];
      heroMotion(root.current, context.conditions, cleanups);
      glyphMotion(root.current);
      const done = choreograph(root.current, context.conditions);
      return () => { done?.(); cleanups.forEach(clean => clean()); };
    });
    return () => mm.revert();
  }, { scope: root });

  // Si cambia la altura (CMS, fuentes), se recalculan los puntos del scroll.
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

  return <div className={`${ej.page} ${styles.page}`} ref={root} data-ej-page="">
    <Seo route={ROUTE} />
    {/* Indicador de avance del recorrido (decorativo): presentación → LifePlacement → retiro → contacto. */}
    <div className={`${ej.rail} ${styles.rail}`} aria-hidden="true" data-rail><span className={ej.railFill} data-rail-fill />{CHAPTERS.map(id => <span key={id} className={ej.railTick} data-rail-tick={id} />)}</div>
    <SectionBlock route={ROUTE} section="hero"><Hero /></SectionBlock>
    <SectionBlock route={ROUTE} section="experiencias"><Experiences /></SectionBlock>
    <SectionBlock route={ROUTE} section="contacto"><Closing /></SectionBlock>
  </div>;
}
