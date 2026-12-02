import { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, MQ, ScrollTrigger, useGSAP } from '../../utils/gsap';
import { contactCtaHref } from '../../utils/safeUrl';
import { Collection, Field, SectionBlock, useSection } from '../../components/institutional/Cms';
import { safeHref, safeImage, validItems } from '../../components/institutional/content';
import { linkedInUrl } from '../../components/institutional/TestimonialCard';
import Seo from '../../components/institutional/Seo';
import { choreograph, headerOffset, trackHeader } from './motion';
import { splitStat } from './text';
import { Arrow, Button, Lit, NEW_TAB, pad, sentences, Words } from './editorial';
import styles from './EjecutivosPage.module.css';

/*
 * Ejecutivos se recorre como una carrera: no una sucesión de puestos, sino un trayecto que avanza.
 * - El hilo dorado nace bajo «puesto» en el título y se prolonga hasta el retrato: la carrera excede al cargo.
 * - El arco (el umbral de la marca) enmarca a Claudia y separa las etapas: cada capítulo entra como una cúpula.
 * - «¿En qué momento…?» se detiene en pantalla hasta recorrer las tres situaciones (solo con movimiento y pantalla ancha).
 * - Todo el contenido se muestra completo y estático sin JavaScript de animación o con prefers-reduced-motion.
 */

const ROUTE = '/ejecutivos';
const PORTRAIT = '/assets/claudia-sanchez/claudia-ejecutivos.webp';
const CALENDLY = 'https://calendly.com/claudiasanchezurencio/45min';
const THEMES = ['light', 'dark', 'lavender'];
const field = (section, path, node) => <Field route={ROUTE} section={section} path={path}>{node}</Field>;
const ctaHref = (href, fallback = CALENDLY) => contactCtaHref(safeHref(href, fallback), 'persona');

/* ── 1 · Hero ─────────────────────────────────────────────────────────── */

function Hero() {
  const { content: c } = useSection(ROUTE, 'hero');
  const image = safeImage(c.image, PORTRAIT);
  return <section id="hero" className={styles.hero} aria-labelledby="ej-hero-title" data-ej-hero>
    <div className={`${styles.container} ${styles.heroInner}`}>
      <div className={styles.heroCopy} data-hero-copy>
        {c.eyebrow && field('hero', 'eyebrow', <p className={styles.eyebrow} data-hero-in>{c.eyebrow}</p>)}
        {/* Una frase por línea: «Tu carrera tiene más de una vida.» / «Diseña la siguiente.» */}
        {field('hero', 'title', <h1 id="ej-hero-title" className={styles.heroTitle}>{sentences(c.title).map((line, index, lines) => <Fragment key={index}>{index > 0 && ' '}<span className={styles.titleLine}><Words text={line} thread={index === lines.length - 1} /></span></Fragment>)}</h1>)}
        {c.paragraph1 && field('hero', 'paragraph1', <p className={styles.heroLead} data-hero-in>{c.paragraph1}</p>)}
        <div className={styles.heroActions} data-hero-in>
          {field('hero', 'cta', <a className="editorial-button is-gold is-down" href={ctaHref(c.cta?.href, '#situaciones')}>{c.cta?.label}</a>)}
        </div>
      </div>
      <div className={styles.heroVisual} data-hero-visual>
        <svg className={styles.heroArches} viewBox="0 0 500 640" aria-hidden="true" data-hero-arches>
          <defs><linearGradient id="ej-arch-fade" x1="0" y1="0" x2="0" y2="640" gradientUnits="userSpaceOnUse"><stop offset=".4" stopColor="#d5a64a" stopOpacity=".5" /><stop offset="1" stopColor="#d5a64a" stopOpacity="0" /></linearGradient></defs>
          <path stroke="url(#ej-arch-fade)" d="M-14 640V246a264 264 0 0 1 528 0v394" data-draw />
          <path stroke="url(#ej-arch-fade)" d="M-58 640V232a308 308 0 0 1 616 0v408" data-draw />
          <path className={styles.heroPath} d="M-220 470C-120 470-80 400 0 392" data-draw />
          <path className={styles.heroPath} d="M500 214c40-40 60-90 120-110" data-draw />
          <circle className={`${styles.heroNode} ${styles.heroNodeEnd}`} cx="620" cy="104" r="6" data-hero-node />
        </svg>
        <span className={styles.heroFrameLine} aria-hidden="true" data-hero-line />
        <div className={styles.heroFrame} data-hero-frame>
          {field('hero', 'image', <img className={styles.heroPortrait} src={image} alt={c.alt || 'Claudia Sánchez Urencio'} width="900" height="1350" fetchPriority="high" decoding="async" data-hero-portrait />)}
        </div>
      </div>
    </div>
  </section>;
}

/* ── 2 · Diferencial ──────────────────────────────────────────────────── */

const DIFFERENTIAL_MARKS = ['se mueve todo lo demás', 'mirada integral', 'lo importante es progresar'];

function Differential() {
  const { content: c } = useSection(ROUTE, 'diferencial');
  return <section id="diferencial" className={styles.differential} data-ej-diff>
    <div className={`${styles.container} ${styles.diffInner}`}>
      {/* Subir, moverte o reinventarte: tres trayectorias que parten del mismo punto. */}
      <svg className={styles.diffGlyph} viewBox="0 0 160 160" aria-hidden="true" data-diff-glyph>
        <circle cx="34" cy="126" r="5" />
        <path d="M34 126V22" data-draw /><path d="M24 34l10-12 10 12" data-draw />
        <path d="M34 126h104" data-draw /><path d="M126 116l12 10-12 10" data-draw />
        <path d="M34 126c30-6 52-30 46-56s-36-22-30 4 44 34 78 6" data-draw />
      </svg>
      {field('diferencial', 'paragraph1', <p className={styles.diffText} data-lit><Lit text={c.paragraph1} phrases={DIFFERENTIAL_MARKS} /></p>)}
    </div>
  </section>;
}

/* ── 3 · Momento profesional ──────────────────────────────────────────── */

function Moments() {
  const { content: c } = useSection(ROUTE, 'situaciones');
  const items = validItems(c.items);
  const [active, setActive] = useState(0);
  const current = Math.min(active, Math.max(0, items.length - 1));
  const stage = useRef(null);
  const grid = useRef(null);

  // Pantallas anchas con movimiento: la sección se detiene con las tres situaciones a la vista y el scroll las recorre
  // una a una (la vista previa cambia con cada una); al terminar la tercera, el recorrido sigue.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MQ.motion} and (min-width: 961px) and (min-height: 640px)`, () => {
      if (!stage.current || items.length < 2) return;
      // Si el título y las situaciones entran juntos en pantalla, se detiene toda la sección; si no, solo las situaciones.
      const room = window.innerHeight - headerOffset(stage.current) - 40;
      const element = grid.current && grid.current.offsetHeight <= room ? grid.current : stage.current;
      let last = -1;
      const center = () => { const top = headerOffset(element); return `center ${Math.round(top + (window.innerHeight - top) / 2)}px`; };
      ScrollTrigger.create({
        trigger: element, pin: true, anticipatePin: 1, refreshPriority: 1, invalidateOnRefresh: true,
        start: center, end: () => `+=${Math.round(window.innerHeight * .42 * items.length)}`,
        onUpdate: self => {
          const index = Math.min(items.length - 1, Math.floor(self.progress * items.length));
          if (index !== last) { last = index; setActive(index); }
        },
      });
    });
    return () => mm.revert();
  }, { scope: stage, dependencies: [items.length] });

  // Al elegir una situación, el programa de destino «recibe» al visitante con un destello en su número.
  function arrive(href) {
    const target = href.startsWith('#') ? document.getElementById(href.slice(1)) : null;
    if (!target) return;
    target.removeAttribute('data-arrived');
    requestAnimationFrame(() => target.setAttribute('data-arrived', ''));
    window.setTimeout(() => target.removeAttribute('data-arrived'), 2400);
  }

  return <section id="situaciones" className={styles.moments} aria-labelledby="ej-moments-title" data-ej-moments>
    <div className={`${styles.container} ${styles.momentsGrid}`} ref={grid}>
      <header className={styles.momentsIntro} data-reveal>
        <div>
          {c.eyebrow && field('situaciones', 'eyebrow', <p className={styles.eyebrow}>{c.eyebrow}</p>)}
          {field('situaciones', 'title', <h2 id="ej-moments-title" className={styles.sectionTitle}>{c.title}</h2>)}
        </div>
        <div className={styles.momentsCopy}>
          {field('situaciones', 'paragraph1', <p className={styles.momentsLead}>{c.paragraph1}</p>)}
        </div>
      </header>
      <div className={styles.momentsStage} ref={stage} style={{ '--active': current, '--count': Math.max(1, items.length) }} data-moments-stage>
        <div className={styles.momentsListWrap}>
          <span className={styles.momentsRail} aria-hidden="true" data-moments-rail><span className={styles.momentsRailFill} /></span>
          <Collection route={ROUTE} section="situaciones" path="items"><ol className={styles.momentList}>{items.map((item, index) => {
            const href = ctaHref(item.href, '#programas');
            return <Collection key={item._id} route={ROUTE} section="situaciones" path="items" itemId={item._id}><li className={styles.moment} data-active={index === current || undefined} data-moment>
              <a className={styles.momentLink} href={href} onMouseMove={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => arrive(href)}>
                <span className={styles.momentNumber} aria-hidden="true">{pad(index + 1)}</span>
                <span className={styles.momentText}>{item.title}</span>
                <span className={styles.momentProgram}>
                  <span className={styles.momentLabel}>{c.programLabel}</span>
                  <span className={styles.momentName}>{item.label}{' '}<Arrow className={styles.momentArrow} /></span>
                </span>
              </a>
            </li></Collection>;
          })}</ol></Collection>
        </div>
        {/* Vista previa decorativa del programa (el contenido completo está en cada programa): solo pantallas anchas. */}
        <div className={styles.momentPreview} aria-hidden="true" data-moment-preview>
          <span className={styles.previewArch} />
          <span className={styles.previewCount}><b>{pad(current + 1)}</b> / {pad(items.length)}</span>
          {items.map((item, index) => {
            return <div key={item._id} className={styles.previewCard} data-active={index === current || undefined}>
              {item.descriptor && <span className={styles.previewDescriptor}>{item.descriptor}</span>}
              <span className={styles.previewTitle}>{item.label}</span>
              {item.summary && <span className={styles.previewIntro}>{item.summary}</span>}
            </div>;
          })}
        </div>
      </div>
    </div>
  </section>;
}

/* ── 4 · Herramientas comunes ─────────────────────────────────────────── */

function Tools() {
  const { content: c } = useSection(ROUTE, 'herramientas');
  const items = validItems(c.items);
  return <section id="herramientas" className={styles.tools} aria-labelledby="ej-tools-title" data-ej-tools>
    <div className={`${styles.container} ${styles.toolsInner}`}>
      <header className={styles.toolsHead} data-reveal>
        {c.eyebrow && field('herramientas', 'eyebrow', <p className={styles.eyebrow}>{c.eyebrow}</p>)}
        {field('herramientas', 'title', <h2 id="ej-tools-title" className={styles.toolsTitle}>{sentences(c.title).map((line, index) => <Fragment key={index}>{index > 0 && ' '}<span className={styles.titleLine}>{line}</span></Fragment>)}</h2>)}
        {c.paragraph1 && field('herramientas', 'paragraph1', <p className={styles.toolsText}>{c.paragraph1}</p>)}
      </header>
      <Collection route={ROUTE} section="herramientas" path="items"><ol className={styles.toolsList} data-tools-list>{items.map((item, index) => <Collection key={item._id} route={ROUTE} section="herramientas" path="items" itemId={item._id}><li className={styles.toolItem} data-tool>
        <span className={styles.toolNumber} aria-hidden="true">{pad(index + 1)}</span>
        <h3 className={styles.toolTitle}>{item.title}</h3>
        <p className={styles.toolText}>{item.description}</p>
      </li></Collection>)}</ol></Collection>
    </div>
  </section>;
}

/* ── 5 · Programas ────────────────────────────────────────────────────── */

/** Diagrama decorativo (el texto lo dice todo): al pasar el puntero por un área se ilumina ella, su conexión y el centro. */
function Ecosystem({ nodes }) {
  const [on, setOn] = useState(-1);
  return <div className={styles.ecosystem} aria-hidden="true" data-ecosystem data-hover={on >= 0 || undefined} onMouseLeave={() => setOn(-1)}>
    <svg className={styles.ecoLines} viewBox="0 0 400 400" data-eco-lines>
      <circle className={styles.ecoOrbit} cx="200" cy="200" r="150" />
      <circle cx="200" cy="200" r="104" data-draw />
      {nodes.map((_, index) => {
        const angle = (-135 + index * (360 / nodes.length)) * Math.PI / 180;
        return <path key={index} d={`M200 200L${(200 + 104 * Math.cos(angle)).toFixed(1)} ${(200 + 104 * Math.sin(angle)).toFixed(1)}`} data-draw data-line data-on={on === index || undefined} />;
      })}
    </svg>
    <span className={styles.ecoCore} data-eco-core />
    <ul className={styles.ecoNodes}>{nodes.map((node, index) => <li key={node} className={styles.ecoNode} style={{ '--n': index }} data-eco-node data-on={on === index || undefined} onMouseEnter={() => setOn(index)}><span className={styles.ecoDot} /><span className={styles.ecoLabel}>{node}</span></li>)}</ul>
  </div>;
}

/** Una parada del recorrido: un apartado del programa con su etiqueta (a la izquierda en escritorio, arriba en pantallas angostas). */
function Stop({ name, label, className = '', children }) {
  return <div className={`${styles.pRow} ${className}`} data-facet data-station>
    {label && field('programas', name, <h3 className={styles.facetLabel}>{label}</h3>)}
    {children}
  </div>;
}

const paragraphs = (text, className) => String(text).split('\n\n').map((paragraph, n) => <p key={n} className={className}>{paragraph}</p>);

function Program({ item, index, labels }) {
  const theme = THEMES[index % THEMES.length];
  const nodes = (item.ecosystem || '').split('\n').map(line => line.trim()).filter(Boolean);
  const work = (item.work || '').split('\n').map(line => line.trim()).filter(Boolean);
  // Reconexión presenta su público en «description»: se lee como «A quién va dirigido», igual que los otros dos.
  const audience = item.audience || item.description;
  const text = (name, value) => value && <Stop name={name} label={labels[name]}><div>{paragraphs(value, styles.facetText)}</div></Stop>;
  return <Collection route={ROUTE} section="programas" path="items" itemId={item._id}>
    <article id={item._id} className={`${styles.program} ${index > 0 ? styles.domed : ''}`} data-theme={theme} data-tone={theme === 'dark' ? 'dark' : undefined} data-dome={index > 0 || undefined} aria-labelledby={`${item._id}-title`} data-program>
      <div className={`${styles.container} ${styles.programGrid}`}>
        <div className={styles.trail} aria-hidden="true">
          <span className={styles.trailLine} data-trail-line><span className={styles.trailFill} data-trail-fill /></span>
          <span className={styles.trailNode}><span>{pad(index + 1)}</span></span>
        </div>
        <header className={styles.programHead} data-program-head>
          <p className={styles.programKicker}><span className={styles.programNumber} aria-hidden="true">{pad(index + 1)}</span>{item.descriptor && <span>{item.descriptor}</span>}</p>
          <h2 id={`${item._id}-title`} className={styles.programTitle}>{item.title}</h2>
          {item.intro && <p className={styles.programIntro}>{item.intro}</p>}
        </header>
        {text('audienceLabel', audience)}
        {text('solvesLabel', item.solves)}
        {text('approachLabel', item.approach)}
        {work.length > 0 && <Stop name="workLabel" label={labels.workLabel}><ul className={styles.workList}>{work.map(line => <li key={line}>{line}</li>)}</ul></Stop>}
        {item.differential && <Stop className={styles.pEco}><div className={styles.ecoWrap}>
          <div className={styles.bandCopy}>
            {item.differentialTitle && <h3 className={styles.bandTitle}>{item.differentialTitle}</h3>}
            <p className={styles.bandText}>{item.differential}</p>
          </div>
          {nodes.length > 0 && <Ecosystem nodes={nodes} />}
        </div></Stop>}
        {(item.result || item.ctaLabel) && <Stop name="resultLabel" label={item.result && labels.resultLabel} className={styles.pResult}><div>
          {item.result && <p className={styles.resultText}>{item.result}</p>}
          {item.ctaLabel && <Button href={ctaHref(item.ctaHref)} className={styles.programCta} data-program-cta={item._id}>{item.ctaLabel}</Button>}
        </div></Stop>}
      </div>
    </article>
  </Collection>;
}

function Programs() {
  const { content: c } = useSection(ROUTE, 'programas');
  const items = validItems(c.items);
  return <section id="programas" className={styles.programs} aria-label="Programas" data-ej-programs>
    <Collection route={ROUTE} section="programas" path="items"><div className={styles.programList}>
      {items.map((item, index) => <Program key={item._id} item={item} index={index} labels={c} />)}
    </div></Collection>
  </section>;
}

/* ── 6 · Cómo trabajamos ──────────────────────────────────────────────── */

function Process() {
  const { content: c } = useSection(ROUTE, 'enfoque');
  const steps = validItems(c.items);
  return <section id="enfoque" className={styles.process} aria-labelledby="ej-process-title" data-ej-process>
    <div className={styles.container}>
      <header className={styles.processHead} data-reveal>
        {field('enfoque', 'eyebrow', <p className={styles.eyebrow}>{c.eyebrow}</p>)}
        {field('enfoque', 'title', <h2 id="ej-process-title" className={styles.sectionTitle}>{c.title}</h2>)}
      </header>
      <div className={styles.stepsWrap} data-steps>
        <span className={styles.stepsTrack} aria-hidden="true"><span className={styles.stepsFill} data-steps-fill /></span>
        <Collection route={ROUTE} section="enfoque" path="items"><ol className={styles.steps}>{steps.map((step, index) => <Collection key={step._id} route={ROUTE} section="enfoque" path="items" itemId={step._id}><li className={styles.step} data-step>
          <span className={styles.stepDot} aria-hidden="true"><span>{pad(index + 1)}</span></span>
          <h3 className={styles.stepTitle}>{step.title}</h3>
          <p className={styles.stepText}>{step.description}</p>
        </li></Collection>)}</ol></Collection>
      </div>
      {c.cta && <div className={styles.processAction} data-reveal>{field('enfoque', 'cta', <Button href={ctaHref(c.cta.href)}>{c.cta.label}</Button>)}</div>}
    </div>
  </section>;
}

/* ── 7 · Trayectoria ──────────────────────────────────────────────────── */

function Record() {
  const { content: c } = useSection(ROUTE, 'trayectoria');
  const stats = validItems(c.items);
  return <section id="trayectoria" className={styles.record} aria-labelledby="ej-record-title" data-ej-record>
    <div className={`${styles.container} ${styles.recordInner}`}>
      <header className={styles.recordHead} data-reveal>
        {field('trayectoria', 'eyebrow', <p className={styles.eyebrow}>{c.eyebrow}</p>)}
        {field('trayectoria', 'title', <h2 id="ej-record-title" className={styles.recordTitle}>{c.title}</h2>)}
      </header>
      <Collection route={ROUTE} section="trayectoria" path="items"><ul className={styles.stats}>{stats.map(stat => {
        const { prefix, figure, suffix } = splitStat(stat.value);
        return <Collection key={stat._id} route={ROUTE} section="trayectoria" path="items" itemId={stat._id}><li className={styles.stat} data-stat>
          {/* Los lectores de pantalla leen el valor tal cual; a la vista, el número se anima (su valor final reserva el ancho)
              y una unidad en palabras («años») se compone más pequeña. */}
          <strong className={styles.statValue}><span className="sr-only">{stat.value}</span><span className={styles.statShown} aria-hidden="true">
            {prefix}
            {figure && <span className={styles.statFigure}><span className={styles.statGhost}>{figure}</span><span className={styles.statCount} data-count={figure}>{figure}</span></span>}
            {suffix && <span className={/\p{L}/u.test(suffix) ? styles.statUnit : undefined}>{suffix}</span>}
          </span></strong>
          <span className={styles.statLabel}>{stat.label}</span>
        </li></Collection>;
      })}</ul></Collection>
    </div>
  </section>;
}

/* ── 8 · Testimonios ──────────────────────────────────────────────────── */

function Voices() {
  const { content: c } = useSection(ROUTE, 'testimonios');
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
  return <section id="testimonios" className={`${styles.voices} ${styles.domed}`} data-dome aria-labelledby="ej-voices-title" data-ej-voices>
    <div className={styles.container}>
      <header className={styles.voicesHead} data-reveal>
        {field('testimonios', 'eyebrow', <p className={styles.eyebrow}>{c.eyebrow}</p>)}
        {field('testimonios', 'title', <h2 id="ej-voices-title" className={styles.sectionTitle}>{c.title}</h2>)}
      </header>
      <Collection route={ROUTE} section="testimonios" path="items"><div className={styles.voicesStage} data-voices-stage>
        <div className={styles.voiceTabs} role="tablist" aria-label={c.eyebrow} onKeyDown={onKeyDown}>{items.map((item, index) => {
          const portrait = safeImage(item.image);
          return <button key={item._id} ref={node => { tabs.current[index] = node; }} type="button" role="tab" id={`voz-${item._id}`} aria-selected={index === current} aria-controls={`voz-panel-${item._id}`} tabIndex={index === current ? 0 : -1} className={styles.voiceTab} onClick={() => setActive(index)}>
            <span className={styles.voiceAvatar}>{portrait ? <img src={portrait} alt="" width="100" height="100" loading="lazy" decoding="async" /> : <span>{item.author?.[0]}</span>}</span>
            <span className={styles.voiceWho}><strong>{item.author}</strong><span>{item.role}</span>{item.programLabel && <small className={styles.voiceProgram}>{item.programLabel}</small>}</span>
          </button>;
        })}</div>
        <div className={styles.voicePanels}>
          <span className={styles.voiceMark} aria-hidden="true">“</span>
          {items.map((item, index) => {
            // Solo se enlaza una recomendación con URL de LinkedIn válida; sin ella no se muestra un enlace sustituto.
            const source = linkedInUrl(item.linkedinUrl);
            const selected = index === current;
            let word = 0;
            return <Collection key={item._id} route={ROUTE} section="testimonios" path="items" itemId={item._id}><figure id={`voz-panel-${item._id}`} role="tabpanel" aria-labelledby={`voz-${item._id}`} className={styles.voicePanel} data-active={selected || undefined} inert={!selected} tabIndex={selected ? 0 : -1}>
              <blockquote className={styles.voiceQuote} lang={item.lang || undefined}><p>{item.quote.split(/(\s+)/).map((token, t) => /^\s+$/.test(token) || !token ? token : <span key={t} style={{ '--w': word++ }}>{token}</span>)}</p></blockquote>
              {/* Donde las pestañas solo muestran el nombre (mobile), la etiqueta acompaña a la cita. */}
              {item.programLabel && <small className={`${styles.voiceProgram} ${styles.voiceProgramPanel}`}>{item.programLabel}</small>}
              {source && <figcaption className={styles.voiceCaption}>
                <a className={styles.voiceSource} href={source} target="_blank" rel="noopener noreferrer"><i aria-hidden="true">in</i><span>{item.sourceLabel || 'RECOMENDACIÓN PÚBLICA EN LINKEDIN'}</span><Arrow />{NEW_TAB}</a>
              </figcaption>}
            </figure></Collection>;
          })}
        </div>
      </div></Collection>
    </div>
  </section>;
}

/* ── 9 · Cierre ───────────────────────────────────────────────────────── */

function Closing() {
  const { content: c } = useSection(ROUTE, 'contacto');
  return <section id="contacto" className={`${styles.closing} ${styles.domed}`} data-dome aria-labelledby="ej-closing-title" data-ej-closing>
    <div className={styles.closingSky} aria-hidden="true">
      <span className={styles.closingThread} data-closing-thread />
      {[0, 1, 2, 3].map(ring => <span key={ring} className={styles.closingRing} style={{ '--r': ring }} data-closing-ring />)}
      <span className={styles.closingGlow} data-closing-glow />
    </div>
    <div className={`${styles.container} ${styles.closingInner}`}>
      {field('contacto', 'eyebrow', <p className={styles.eyebrow} data-closing-in>{c.eyebrow}</p>)}
      {field('contacto', 'title', <h2 id="ej-closing-title" className={styles.closingTitle}><Words text={c.title} /></h2>)}
      {field('contacto', 'paragraph1', <p className={styles.closingText} data-closing-in>{c.paragraph1}</p>)}
      {c.cta && <div className={styles.closingAction} data-closing-in>{field('contacto', 'cta', <Button href={ctaHref(c.cta.href)} data-magnetic>{c.cta.label}</Button>)}</div>}
    </div>
  </section>;
}

/* ── Página ───────────────────────────────────────────────────────────── */

const CHAPTERS = ['hero', 'situaciones', 'programas', 'enfoque', 'testimonios', 'contacto'];

export default function EjecutivosPage() {
  const root = useRef(null);
  const { hash } = useLocation();
  useEffect(() => trackHeader(root.current), []);

  // Enlaces internos (botón del hero, situaciones): desplazamiento suave solo para ese clic; los
  // cambios de página siguen siendo instantáneos y con movimiento reducido el salto es directo.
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

  // Llegada con ancla (enlaces de Inicio, /personas#…): salto directo al destino. Un desplazamiento suave quedaría
  // anulado por el refresh inicial de ScrollTrigger, que restaura la posición previa.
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
      return choreograph(root.current, context.conditions);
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
  return <div className={styles.page} ref={root} data-header-on-dark data-ej-page="">
    <Seo route={ROUTE} />
    {/* Indicador de avance del recorrido (decorativo). */}
    <div className={styles.rail} aria-hidden="true"><span className={styles.railFill} data-rail-fill />{CHAPTERS.map(id => <span key={id} className={styles.railTick} data-rail-tick={id} />)}</div>
    <div className={styles.opening} data-tone="dark">
      {block('hero', <Hero />)}
      {block('diferencial', <Differential />)}
    </div>
    <div className={`${styles.chapterLight} ${styles.domed}`} data-dome>
      {block('situaciones', <Moments />)}
      {block('herramientas', <Tools />)}
    </div>
    {block('programas', <Programs />)}
    <div className={`${styles.chapterDark} ${styles.domed}`} data-tone="dark" data-dome>
      {block('enfoque', <Process />)}
      {block('trayectoria', <Record />)}
    </div>
    {block('testimonios', <Voices />)}
    {block('contacto', <Closing />)}
  </div>;
}
