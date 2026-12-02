import { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, MQ, ScrollTrigger, useGSAP } from '../../utils/gsap';
import { contactCtaHref } from '../../utils/safeUrl';
import { Collection, Field, SectionBlock, useSection } from '../../components/institutional/Cms';
import { content, safeHref, safeImage, validItems } from '../../components/institutional/content';
import { linkedInUrl } from '../../components/institutional/TestimonialCard';
import Seo from '../../components/institutional/Seo';
import { choreograph, trackHeader } from '../EjecutivosPage/motion';
import { splitPhrases } from '../EjecutivosPage/text';
import { Arrow, Button, NEW_TAB, pad, sentences, Words } from '../EjecutivosPage/editorial';
import ej from '../EjecutivosPage/EjecutivosPage.module.css';
import { companyMotion } from './motion';
import { parsePhases, resolveBusinessTestimonials, splitCases, splitResult } from './content';
import styles from './EmpresasPage.module.css';

/*
 * Empresas comparte el sistema editorial de Ejecutivos (tipografía, umbrales en cúpula, hilo dorado de los programas,
 * proceso, testimonios, cierre e indicador lateral) con una narrativa propia: la organización como sistema.
 * - Apertura marfil: Claudia dentro del arco azul, rodeada por órbitas con nodos (líderes y equipos de un mismo sistema).
 * - «Momento de la organización»: un único tronco que se bifurca en las dos situaciones; cada rama lleva a su programa.
 * - Los dos programas forman un solo recorrido sobre el hilo; los cuatro momentos de Equipos se leen como una secuencia.
 * - Todo el contenido se muestra completo y estático sin JavaScript de animación o con prefers-reduced-motion.
 */

const ROUTE = '/empresas';
const PORTRAIT = '/assets/claudia-sanchez/claudia-empresas.webp';
const CONTACT = '/contacto';
const field = (section, path, node) => <Field route={ROUTE} section={section} path={path}>{node}</Field>;
const ctaHref = (href, fallback = CONTACT) => contactCtaHref(safeHref(href, fallback), 'empresa');

/** Frases que se destacan sin repetirse (si el texto del CMS cambia y la frase ya no está, simplemente no se marca). */
const SOLVES_MARKS = ['Muchas veces el “qué” está resuelto y lo que hay que trabajar es el “cómo”.', 'Resolvemos la fricción y la convertimos en comunicación'];
const METHOD_MARKS = ['Leadership Circle Profile', 'How to Fascinate', 'New Leader Assimilation'];
const CASE_MARKS = ['Grisi', 'Nestlé'];

/** Texto con frases destacadas; unir los tramos devuelve el texto intacto. */
function Marked({ text = '', phrases = [], className }) {
  return splitPhrases(String(text), phrases).map((part, index) => part.mark ? <span key={index} className={className}>{part.text}</span> : <Fragment key={index}>{part.text}</Fragment>);
}

/** Marca un elemento de destino con un destello breve al llegar desde un enlace interno. */
function arrive(href) {
  const target = href?.startsWith('#') ? document.getElementById(href.slice(1)) : null;
  if (!target) return;
  target.removeAttribute('data-arrived');
  requestAnimationFrame(() => target.setAttribute('data-arrived', ''));
  window.setTimeout(() => target.removeAttribute('data-arrived'), 2400);
}

/* ── 1 · Hero ─────────────────────────────────────────────────────────── */

function Hero() {
  const { content: c } = useSection(ROUTE, 'hero');
  const image = safeImage(c.image, PORTRAIT);
  return <section id="hero" className={styles.hero} aria-labelledby="em-hero-title" data-ej-hero>
    <div className={styles.heroInner}>
      <div className={styles.heroCopy} data-hero-copy>
        {c.eyebrow && field('hero', 'eyebrow', <p className={ej.eyebrow} data-hero-in>{c.eyebrow}</p>)}
        {field('hero', 'title', <h1 id="em-hero-title" className={styles.heroTitle}><Words text={c.title} thread accentClass={styles.heroAccent} /></h1>)}
        {c.paragraph1 && field('hero', 'paragraph1', <p className={styles.heroLead} data-hero-in>{c.paragraph1}</p>)}
        {c.cta?.label && <div className={styles.heroActions} data-hero-in>
          {field('hero', 'cta', <a className="editorial-button is-down" href={ctaHref(c.cta.href, '#desafios')}>{c.cta.label}</a>)}
        </div>}
      </div>
      <div className={styles.heroVisual} data-hero-visual>
        {/* Órbitas y nodos: líderes y equipos que forman un mismo sistema alrededor del arco. Decorativo. */}
        <svg className={styles.heroOrbits} viewBox="0 0 500 640" aria-hidden="true" data-hero-arches>
          {/* Solo del lado exterior del arco: ninguna línea cruza el texto. */}
          <path d="M-30 640V250a280 280 0 0 1 560 0v390" data-draw />
          <path d="M-78 640V236a328 328 0 0 1 656 0v404" data-draw />
          <path className={styles.heroSpan} d="M560 420c40 20 70 60 82 116" data-draw />
          <circle className={styles.heroNode} cx="578" cy="132" r="4" data-hero-node />
          <circle className={`${styles.heroNode} ${styles.heroNodeFill}`} cx="642" cy="536" r="5" data-hero-node />
        </svg>
        <span className={styles.heroFrameLine} aria-hidden="true" data-hero-line />
        <div className={styles.heroFrame} data-hero-frame>
          {field('hero', 'image', <img className={styles.heroPortrait} src={image} alt={c.alt || 'Claudia Sánchez Urencio'} width="900" height="986" fetchPriority="high" decoding="async" data-hero-portrait />)}
        </div>
      </div>
    </div>
  </section>;
}

/* ── 2 · Momento de la organización ───────────────────────────────────── */

function Moments() {
  const { content: c } = useSection(ROUTE, 'desafios');
  const items = validItems(c.items);
  const [active, setActive] = useState(-1);
  return <section id="desafios" className={styles.moments} aria-labelledby="em-moments-title" data-em-moments>
    <div className={ej.container}>
      <header className={styles.momentsHead} data-reveal>
        {c.eyebrow && field('desafios', 'eyebrow', <p className={ej.eyebrow}>{c.eyebrow}</p>)}
        {field('desafios', 'title', <h2 id="em-moments-title" className={`${ej.sectionTitle} ${styles.momentsTitle}`}>{c.title}</h2>)}
      </header>
      <div className={styles.fork} data-active={active >= 0 ? active : undefined} onMouseLeave={() => setActive(-1)}>
        {/* Un tronco que se bifurca: cada rama baja hacia su situación. Decorativo (pantallas anchas). */}
        <svg className={styles.forkLines} viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true" data-fork>
          <path d="M500 0V44" data-draw />
          <path className={styles.forkBranch} d="M500 44C500 92 250 64 250 120" data-draw data-branch="0" />
          <path className={styles.forkBranch} d="M500 44C500 92 750 64 750 120" data-draw data-branch="1" />
        </svg>
        <Collection route={ROUTE} section="desafios" path="items"><ol className={styles.options}>{items.map((item, index) => {
          const href = safeHref(item.href, `#${item._id}`);
          const nameId = `em-option-${item._id}`;
          return <Collection key={item._id} route={ROUTE} section="desafios" path="items" itemId={item._id}>
            <li className={styles.option} data-on={active === index || undefined} data-option onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onBlur={() => setActive(-1)}>
              <span className={styles.optionNumber} aria-hidden="true">{pad(index + 1)}</span>
              <p className={styles.optionSituation}>{item.title}</p>
              <p id={nameId} className={styles.optionProgram}>{item.label}</p>
              {item.cta && <a className={styles.optionLink} href={href} aria-describedby={nameId} onClick={() => arrive(href)}>
                <span>{item.cta}</span><Arrow className={styles.optionArrow} />
              </a>}
            </li>
          </Collection>;
        })}</ol></Collection>
      </div>
    </div>
  </section>;
}

/* ── 3 y 4 · Programas ────────────────────────────────────────────────── */

const THEMES = ['light', 'lavender'];
const paragraphs = (text, className, phrases, markClass) => String(text).split('\n\n').map((paragraph, n) => <p key={n} className={className}>{phrases ? <Marked text={paragraph} phrases={phrases} className={markClass} /> : paragraph}</p>);

/** Una parada del recorrido: un apartado del programa con su etiqueta (la misma composición que Ejecutivos y Comunidad). */
function Stop({ name, label, className = '', children }) {
  return <div className={`${ej.pRow} ${className}`} data-facet data-station>
    {label && field('servicios', name, <h3 className={ej.facetLabel}>{label}</h3>)}
    {children}
  </div>;
}

/** Los momentos de un programa: una lista compacta bajo «en cuatro momentos:», con la cifra en un margen propio. */
function Phases({ phases }) {
  return <ol className={styles.phases} data-phases>{phases.map(phase => <li key={phase.title} className={styles.phase} data-phase>
    <h4 className={styles.phaseTitle}>{phase.number && <span className={styles.phaseNumber}>{phase.number}</span>}{phase.number && ' '}{phase.name}</h4>
    {phase.text && <p className={styles.phaseText}>{phase.text}</p>}
  </li>)}</ol>;
}

function Program({ item, index, labels }) {
  const theme = THEMES[index % THEMES.length];
  const phases = parsePhases(item.phases);
  const { conclusion, rest } = splitResult(item.result);
  const cases = splitCases(rest);
  return <Collection route={ROUTE} section="servicios" path="items" itemId={item._id}>
    <article id={item._id} className={`${ej.program} ${ej.domed}`} data-theme={theme} data-dome aria-labelledby={`${item._id}-title`} data-program>
      <div className={`${ej.container} ${ej.programGrid}`}>
        <div className={ej.trail} aria-hidden="true">
          <span className={ej.trailLine} data-trail-line><span className={ej.trailFill} data-trail-fill /></span>
          <span className={ej.trailNode}><span>{pad(index + 1)}</span></span>
        </div>
        <header className={ej.programHead} data-program-head>
          {item.category && <p className={`${ej.programKicker} ${styles.programKicker}`}>{item.category}</p>}
          <h2 id={`${item._id}-title`} className={ej.programTitle}>{item.title}</h2>
          {item.intro && <p className={ej.programIntro}>{item.intro}</p>}
        </header>
        {item.audience && <Stop name="audienceLabel" label={labels.audienceLabel}><div>{paragraphs(item.audience, ej.facetText)}</div></Stop>}
        {item.solves && <Stop name="solvesLabel" label={labels.solvesLabel}><div>{paragraphs(item.solves, ej.facetText, SOLVES_MARKS, styles.solvesMark)}</div></Stop>}
        {(item.approach || phases.length > 0) && <Stop name="approachLabel" label={labels.approachLabel}><div>
          {item.approach && paragraphs(item.approach, ej.facetText, METHOD_MARKS, styles.methodMark)}
          {phases.length > 0 && <Phases phases={phases} />}
        </div></Stop>}
        {(item.result || item.ctaLabel) && <Stop name="resultLabel" label={item.result && labels.resultLabel} className={ej.pResult}><div>
          {conclusion && <p className={ej.resultText}>{conclusion}</p>}
          {cases.length > 0 && <ul className={styles.cases}>{cases.map(text => <li key={text} className={styles.case}><Marked text={text} phrases={CASE_MARKS} className={styles.caseName} /></li>)}</ul>}
          {item.ctaLabel && <Button href={ctaHref(item.ctaHref)} className={ej.programCta} data-program-cta={item._id}>{item.ctaLabel}</Button>}
        </div></Stop>}
      </div>
    </article>
  </Collection>;
}

function Programs() {
  const { content: c } = useSection(ROUTE, 'servicios');
  const items = validItems(c.items);
  return <section id="servicios" className={`${ej.programs}`} aria-label="Programas" data-ej-programs>
    <Collection route={ROUTE} section="servicios" path="items"><div className={ej.programList}>
      {items.map((item, index) => <Program key={item._id} item={item} index={index} labels={c} />)}
    </div></Collection>
  </section>;
}

/* ── 5 · Herramientas de diagnóstico ──────────────────────────────────── */

function Tools() {
  const { content: c } = useSection(ROUTE, 'herramientas');
  const items = validItems(c.items);
  return <section id="herramientas" className={`${ej.tools} ${ej.domed} ${styles.tools}`} data-dome aria-labelledby="em-tools-title" data-ej-tools>
    <div className={`${ej.container} ${ej.toolsInner} ${styles.toolsInner}`}>
      <header className={ej.toolsHead} data-reveal>
        {c.eyebrow && field('herramientas', 'eyebrow', <p className={ej.eyebrow}>{c.eyebrow}</p>)}
        {field('herramientas', 'title', <h2 id="em-tools-title" className={ej.toolsTitle}>{c.title}</h2>)}
        {c.paragraph1 && field('herramientas', 'paragraph1', <p className={ej.toolsText}>{c.paragraph1}</p>)}
      </header>
      <Collection route={ROUTE} section="herramientas" path="items"><ol className={`${ej.toolsList}`} data-tools-list>{items.map((item, index) => <Collection key={item._id} route={ROUTE} section="herramientas" path="items" itemId={item._id}><li className={`${ej.toolItem} ${styles.toolItem}`} data-tool>
        <span className={ej.toolNumber} aria-hidden="true">{pad(index + 1)}</span>
        <h3 className={ej.toolTitle}>{item.title}</h3>
        <p className={ej.toolText}>{item.description}</p>
      </li></Collection>)}</ol></Collection>
    </div>
  </section>;
}

/* ── 6 · Experiencia corporativa ──────────────────────────────────────── */

function Experience() {
  const { content: c } = useSection(ROUTE, 'experiencia');
  return <section id="experiencia" className={styles.experience} aria-labelledby="em-experience-title" data-em-experience>
    <div className={`${ej.container} ${styles.experienceInner}`}>
      <header className={styles.experienceHead} data-reveal>
        {c.eyebrow && field('experiencia', 'eyebrow', <p className={ej.eyebrow}>{c.eyebrow}</p>)}
        {field('experiencia', 'title', <h2 id="em-experience-title" className={styles.experienceTitle}>{sentences(c.title).map((line, index) => <Fragment key={index}>{index > 0 && ' '}<span className={ej.titleLine}>{line}</span></Fragment>)}</h2>)}
      </header>
      <div className={styles.experienceCopy} data-reveal>
        {c.paragraph1 && field('experiencia', 'paragraph1', <p className={styles.experienceText}>{c.paragraph1}</p>)}
        {c.paragraph2 && field('experiencia', 'paragraph2', <p className={styles.experienceStatement}>{c.paragraph2}</p>)}
      </div>
    </div>
  </section>;
}

/* ── 7 · Cómo trabajamos ──────────────────────────────────────────────── */

function Process() {
  const { content: c } = useSection(ROUTE, 'proceso');
  const steps = validItems(c.items);
  return <section id="proceso" className={`${ej.process} ${styles.process}`} aria-labelledby="em-process-title" data-ej-process>
    <div className={ej.container}>
      <header className={`${ej.processHead} ${styles.processHead}`} data-reveal>
        {c.eyebrow && field('proceso', 'eyebrow', <p className={ej.eyebrow}>{c.eyebrow}</p>)}
        {field('proceso', 'title', <h2 id="em-process-title" className={ej.sectionTitle}>{c.title}</h2>)}
      </header>
      {/* Numeración editorial («01 — Diagnóstico»): sin círculos ni línea de progreso, ya presentes en otras partes. */}
      <Collection route={ROUTE} section="proceso" path="items"><ol className={styles.steps} data-em-steps>{steps.map((step, index) => <Collection key={step._id} route={ROUTE} section="proceso" path="items" itemId={step._id}><li className={styles.step} data-em-step>
        <h3 className={styles.stepTitle}><span className={styles.stepNumber} aria-hidden="true">{pad(index + 1)}<span className={styles.stepDash}> — </span></span>{step.title}</h3>
        <p className={styles.stepText}>{step.description}</p>
      </li></Collection>)}</ol></Collection>
      {c.cta?.label && <div className={ej.processAction} data-reveal>{field('proceso', 'cta', <Button href={ctaHref(c.cta.href)}>{c.cta.label}</Button>)}</div>}
    </div>
  </section>;
}

/* ── 8 · Testimonios ──────────────────────────────────────────────────── */

function Voices() {
  const { content: remote } = useSection(ROUTE, 'testimonios');
  const c = resolveBusinessTestimonials(remote, content[ROUTE].testimonios);
  const items = validItems(c.items);
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  const current = Math.min(active, Math.max(0, items.length - 1));
  function onKeyDown(event) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const edge = { Home: 0, End: items.length - 1 }[event.key];
    if (step === undefined && edge === undefined) return;
    event.preventDefault();
    const next = edge ?? (current + step + items.length) % items.length;
    setActive(next);
    tabs.current[next]?.focus();
  }
  return <section id="testimonios" className={`${ej.voices} ${ej.domed}`} data-dome aria-labelledby="em-voices-title" data-ej-voices>
    <div className={ej.container}>
      <header className={ej.voicesHead} data-reveal>
        {c.eyebrow && field('testimonios', 'eyebrow', <p className={ej.eyebrow}>{c.eyebrow}</p>)}
        {field('testimonios', 'title', <h2 id="em-voices-title" className={ej.sectionTitle}>{c.title}</h2>)}
      </header>
      <Collection route={ROUTE} section="testimonios" path="items"><div className={ej.voicesStage} data-voices-stage>
        <div className={ej.voiceTabs} role="tablist" aria-label={c.eyebrow || 'Testimonios'} onKeyDown={onKeyDown}>{items.map((item, index) => {
          const portrait = safeImage(item.image);
          const initials = item.initials || item.author?.[0];
          return <button key={item._id} ref={node => { tabs.current[index] = node; }} type="button" role="tab" id={`voz-${item._id}`} aria-selected={index === current} aria-controls={`voz-panel-${item._id}`} tabIndex={index === current ? 0 : -1} className={ej.voiceTab} onClick={() => setActive(index)}>
            <span className={`${ej.voiceAvatar} ${styles.voiceAvatar}`}>{portrait ? <img src={portrait} alt="" width="100" height="100" loading="lazy" decoding="async" /> : <span aria-hidden="true">{initials}</span>}</span>
            <span className={ej.voiceWho}><strong>{item.author}</strong>{item.role && <span>{item.role}</span>}{item.programLabel && <small className={ej.voiceProgram}>{item.programLabel}</small>}</span>
          </button>;
        })}</div>
        <div className={ej.voicePanels}>
          <span className={ej.voiceMark} aria-hidden="true">“</span>
          {items.map((item, index) => {
            // Solo se enlaza una recomendación con URL de LinkedIn válida; sin ella no se muestra un enlace sustituto.
            const source = linkedInUrl(item.linkedinUrl);
            const selected = index === current;
            // Las recomendaciones extensas se componen un punto más chicas para mantener un ancho de lectura cómodo.
            const long = item.quote.length > 220;
            return <Collection key={item._id} route={ROUTE} section="testimonios" path="items" itemId={item._id}><figure id={`voz-panel-${item._id}`} role="tabpanel" aria-labelledby={`voz-${item._id}`} className={`${ej.voicePanel} ${styles.panel}`} data-active={selected || undefined} inert={!selected} tabIndex={selected ? 0 : -1}>
              {/* La cita cambia como un todo (fundido breve), sin animar palabra por palabra. */}
              <blockquote className={`${ej.voiceQuote} ${styles.quote}`} data-long={long || undefined} lang={item.lang || undefined}><p>{item.quote}</p></blockquote>
              <figcaption className={`${ej.voiceCaption} ${styles.voiceCaption}`}>
                {/* Autoría visible también en pantallas angostas, donde las pestañas solo muestran el nombre. */}
                <span className={styles.voiceByline}><strong>{item.author}</strong>{item.role && <span>{item.role}</span>}{item.programLabel && <small className={ej.voiceProgram}>{item.programLabel}</small>}</span>
                {source && item.sourceLabel && <a className={ej.voiceSource} href={source} target="_blank" rel="noopener noreferrer"><i aria-hidden="true">in</i><span>{item.sourceLabel}</span><Arrow />{NEW_TAB}</a>}
              </figcaption>
            </figure></Collection>;
          })}
        </div>
      </div></Collection>
    </div>
  </section>;
}

/* ── 9 · Contacto ─────────────────────────────────────────────────────── */

function Closing() {
  const { content: c } = useSection(ROUTE, 'contacto');
  return <section id="contacto" className={`${ej.closing} ${ej.domed}`} data-dome aria-labelledby="em-closing-title" data-ej-closing>
    <div className={ej.closingSky} aria-hidden="true">
      <span className={ej.closingThread} data-closing-thread />
      {[0, 1, 2, 3].map(ring => <span key={ring} className={`${ej.closingRing} ${styles.ring}`} style={{ '--r': ring }} data-closing-ring />)}
      <span className={`${ej.closingGlow} ${styles.glow}`} data-closing-glow />
    </div>
    <div className={`${ej.container} ${ej.closingInner}`}>
      {c.eyebrow && field('contacto', 'eyebrow', <p className={ej.eyebrow} data-closing-in>{c.eyebrow}</p>)}
      {field('contacto', 'title', <h2 id="em-closing-title" className={`${ej.closingTitle} ${styles.closingTitle}`}><Words text={c.title} /></h2>)}
      {c.paragraph1 && field('contacto', 'paragraph1', <p className={ej.closingText} data-closing-in>{c.paragraph1}</p>)}
      {c.cta?.label && <div className={ej.closingAction} data-closing-in>{field('contacto', 'cta', <Button href={ctaHref(c.cta.href)} data-magnetic>{c.cta.label}</Button>)}</div>}
    </div>
  </section>;
}

/* ── Página ───────────────────────────────────────────────────────────── */

export default function EmpresasPage() {
  const root = useRef(null);
  const { hash } = useLocation();
  useEffect(() => trackHeader(root.current), []);

  // Enlaces internos (botón del hero, situaciones): desplazamiento suave solo para ese clic; con movimiento reducido,
  // salto directo.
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

  // Llegada con ancla (/empresas#…): salto directo al destino, también después del refresh inicial de ScrollTrigger.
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
      const undoCompany = companyMotion(root.current, context.conditions);
      const undoShared = choreograph(root.current, context.conditions);
      return () => { undoShared?.(); undoCompany?.(); };
    });
    return () => mm.revert();
  }, { scope: root });

  // Si cambia la altura (CMS, fuentes, imágenes), se recalculan los puntos del scroll.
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
  return <div className={`${ej.page} ${styles.page}`} ref={root} data-ej-page="">
    <Seo route={ROUTE} />
    {/* Indicador de avance (decorativo): solo la línea, sin marcas por capítulo, para no competir con el hilo de los programas. */}
    <div className={`${ej.rail} ${styles.rail}`} aria-hidden="true"><span className={`${ej.railFill} ${styles.railFill}`} data-rail-fill /></div>
    {block('hero', <Hero />)}
    <div className={`${styles.chapterDark} ${ej.domed}`} data-tone="dark" data-dome>
      {block('desafios', <Moments />)}
    </div>
    {block('servicios', <Programs />)}
    {block('herramientas', <Tools />)}
    <div className={`${ej.chapterDark} ${ej.domed}`} data-tone="dark" data-dome>
      {block('experiencia', <Experience />)}
      {block('proceso', <Process />)}
    </div>
    {block('testimonios', <Voices />)}
    {block('contacto', <Closing />)}
  </div>;
}
