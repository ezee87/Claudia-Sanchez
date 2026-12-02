import { gsap, ScrollTrigger } from '../../utils/gsap';
import { parseCount } from './text';

/*
 * Coreografía de Ejecutivos. Un solo lenguaje de movimiento:
 * - Trazo: el hilo dorado y los arcos se dibujan (stroke-dashoffset), nunca aparecen de golpe.
 * - Ascenso: los textos suben desde una máscara o desde abajo, con desaceleración larga (power3/power4).
 * - Umbral: cada capítulo entra como una cúpula que se aplana mientras sube.
 * Las animaciones ligadas al scroll terminan mientras su contenido sigue a la vista; las secuencias largas
 * (proceso) se reproducen por tiempo al llegar, sin obligar a desplazarse para completarlas.
 * Solo se ejecuta con prefers-reduced-motion: no-preference. Todo usa `from`/`fromTo` sobre el estado final visible.
 */

/** Borde inferior del encabezado flotante (px desde el borde superior de la ventana). */
export function headerOffset(element) {
  const page = element?.closest?.('[data-ej-page]') || document.querySelector('[data-ej-page]');
  const value = page ? parseFloat(getComputedStyle(page).getPropertyValue('--ej-header')) : NaN;
  return Number.isFinite(value) ? value : 80;
}

/** Mide el encabezado flotante y lo publica como --ej-header (anclajes y sección detenida). */
export function trackHeader(page) {
  const header = document.querySelector('.institutional-header');
  if (!page || !header) return undefined;
  const root = document.documentElement;
  const row = header.querySelector('.header-row') || header;
  // Posición en reposo (el encabezado es sticky en top: 0): borde inferior de la cápsula respecto del header.
  const set = () => {
    const value = `${Math.round(row.getBoundingClientRect().bottom - header.getBoundingClientRect().top)}px`;
    page.style.setProperty('--ej-header', value);
    root.style.setProperty('--ej-header', value);
  };
  set();
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(set) : null;
  observer?.observe(row);
  window.addEventListener('resize', set);
  return () => { observer?.disconnect(); window.removeEventListener('resize', set); root.style.removeProperty('--ej-header'); };
}

/** Prepara trazos SVG para dibujarse y los devuelve. */
function drawable(nodes) {
  const strokes = [...nodes];
  strokes.forEach(stroke => {
    const length = typeof stroke.getTotalLength === 'function' ? stroke.getTotalLength() : 0;
    gsap.set(stroke, { strokeDasharray: length, strokeDashoffset: length });
  });
  return strokes;
}

// Entrada que se reproduce una sola vez. No usa `once: true`: ScrollTrigger elimina esos triggers durante su propio
// refresh si se crean con la página ya desplazada (llegada con ancla, cambio de breakpoint) y el refresh falla.
const once = (trigger, start = 'top 82%') => ({ trigger, start, toggleActions: 'play none none none' });

/* ── Apertura ─────────────────────────────────────────────────────────── */

function heroMotion(q, { wide, fine }, cleanups) {
  const hero = q('[data-ej-hero]')[0];
  if (!hero) return;
  const part = selector => hero.querySelectorAll(selector);
  const strokes = drawable(part('[data-hero-arches] [data-draw]'));
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .fromTo(part('[data-hero-frame]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power3.inOut', clearProps: 'clipPath' }, 0)
    .from(part('[data-hero-portrait]'), { scale: 1.12, duration: 2, ease: 'power2.out' }, 0)
    .from(part('[data-word]'), { yPercent: 112, duration: 1.1, ease: 'power4.out', stagger: .05 }, .15)
    .from(part('[data-hero-in]'), { opacity: 0, y: 20, duration: .9, stagger: .12 }, .35)
    .from(part('[data-hero-line]'), { opacity: 0, x: -16, y: 16, duration: 1.2 }, .7)
    .to(strokes, { strokeDashoffset: 0, duration: 1.8, stagger: .12, ease: 'power2.inOut' }, .4)
    .from(part('[data-hero-thread]'), { scaleX: 0, transformOrigin: 'left center', duration: 1.6, ease: 'power3.inOut' }, .9)
    .from(part('[data-hero-node]'), { scale: 0, transformOrigin: '50% 50%', duration: .6, ease: 'back.out(2.2)' }, 1.7);

  // Al salir, el retrato se desplaza en otro plano y el texto se aparta: la siguiente etapa ya está a la vista.
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .5 } })
    .to(part('[data-hero-portrait]'), { yPercent: 7 }, 0)
    .to(part('[data-hero-arches]'), { scale: 1.06, transformOrigin: '50% 100%' }, 0)
    .to(part('[data-hero-copy]'), { yPercent: -10, opacity: .35 }, 0);

  if (!wide || !fine) return;
  const visual = part('[data-hero-visual]')[0];
  const arches = part('[data-hero-arches]')[0];
  const moveVisual = [gsap.quickTo(visual, 'x', { duration: 1.2, ease: 'power3.out' }), gsap.quickTo(visual, 'y', { duration: 1.2, ease: 'power3.out' })];
  const moveArches = gsap.quickTo(arches, 'x', { duration: 1.4, ease: 'power3.out' });
  const onMove = event => {
    const box = hero.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5, y = (event.clientY - box.top) / box.height - .5;
    moveVisual[0](x * 10); moveVisual[1](y * 8); moveArches(x * -18);
  };
  const onLeave = () => { moveVisual[0](0); moveVisual[1](0); moveArches(0); };
  hero.addEventListener('pointermove', onMove);
  hero.addEventListener('pointerleave', onLeave);
  cleanups.push(() => { hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave); });
}

/** Diferencial: la frase se enciende palabra por palabra y termina antes de que llegue la sección siguiente. */
function differentialMotion(q) {
  const block = q('[data-ej-diff]')[0];
  if (!block) return;
  const text = block.querySelector('[data-lit]');
  const range = { trigger: text, start: 'top 88%', end: 'bottom 72%', scrub: .4 };
  gsap.fromTo(block.querySelectorAll('[data-lit-word]'), { opacity: .16 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: range });
  const strokes = drawable(block.querySelectorAll('[data-diff-glyph] [data-draw]'));
  gsap.timeline({ scrollTrigger: range }).to(strokes, { strokeDashoffset: 0, ease: 'none', stagger: .25 });
}

/* ── Umbrales entre capítulos ─────────────────────────────────────────── */

function domeMotion(q) {
  q('[data-dome]').forEach(element => {
    gsap.fromTo(element, { '--dome': 1 }, { '--dome': .08, ease: 'none', scrollTrigger: { trigger: element, start: 'top bottom', end: 'top 30%', scrub: .5 } });
  });
}

/* ── Momento y herramientas ───────────────────────────────────────────── */

function momentsMotion(q) {
  const section = q('[data-ej-moments]')[0];
  if (!section) return;
  const moments = section.querySelectorAll('[data-moment]');
  gsap.from(moments, { opacity: 0, x: 40, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: once(moments[0] || section, 'top 88%') });
  gsap.from(section.querySelectorAll('[data-moments-rail]'), { scaleY: 0, transformOrigin: '50% 0%', duration: 1.3, ease: 'power2.inOut', scrollTrigger: once(section, 'top 70%') });
  gsap.from(section.querySelectorAll('[data-moment-preview]'), { opacity: 0, y: 36, duration: 1.1, ease: 'power3.out', scrollTrigger: once(section, 'top 60%') });
}

function toolsMotion(q) {
  const block = q('[data-ej-tools]')[0];
  if (!block) return undefined;
  const tools = block.querySelectorAll('[data-tool]');
  if (tools.length) gsap.from(tools, { opacity: 0, y: 26, duration: .85, stagger: .12, ease: 'power3.out', scrollTrigger: once(tools[0], 'top 88%') });
  return undefined;
}

/* ── Programas ────────────────────────────────────────────────────────── */

/** Programas: el hilo se completa con el avance y enciende cada parada al alcanzarla. */
function programsMotion(q, cleanups) {
  q('article[data-program]').forEach(article => {
    const line = article.querySelector('[data-trail-line]');
    if (line) {
      // La línea de lectura (62 % de la ventana) es el frente del hilo: cada parada se enciende cuando él la alcanza.
      article.setAttribute('data-trail', '');
      gsap.fromTo(line.querySelector('[data-trail-fill]'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: line, start: 'top 62%', end: 'bottom 62%', scrub: .4 } });
      const stations = [...article.querySelectorAll('[data-station]')];
      stations.forEach(station => ScrollTrigger.create({ trigger: station, start: 'top+=24 62%', end: 'max', onToggle: self => station.toggleAttribute('data-reached', self.isActive) }));
      cleanups.push(() => { article.removeAttribute('data-trail'); stations.forEach(station => station.removeAttribute('data-reached')); });
    }
    const head = article.querySelector('[data-program-head]');
    if (head) gsap.from(head.children, { opacity: 0, y: 28, duration: .9, stagger: .1, ease: 'power3.out', scrollTrigger: once(article, 'top 70%') });
    article.querySelectorAll('[data-facet]').forEach(facet => {
      gsap.timeline({ scrollTrigger: once(facet, 'top 88%') })
        .fromTo(facet, { '--line': 0 }, { '--line': 1, duration: 1, ease: 'power2.inOut' }, 0)
        .from(facet.children, { opacity: 0, y: 18, duration: .8, stagger: .08, ease: 'power3.out' }, .1);
    });
    const ecosystem = article.querySelector('[data-ecosystem]');
    if (ecosystem) {
      const strokes = drawable(ecosystem.querySelectorAll('[data-draw]'));
      gsap.timeline({ scrollTrigger: once(ecosystem, 'top 80%') })
        .from(ecosystem.querySelector('[data-eco-core]'), { scale: 0, duration: .7, ease: 'back.out(2)' }, 0)
        .to(strokes, { strokeDashoffset: 0, duration: 1.1, stagger: .1, ease: 'power2.inOut' }, .15)
        .from(ecosystem.querySelectorAll('[data-eco-node]'), { opacity: 0, scale: .6, duration: .6, stagger: .12, ease: 'back.out(1.8)' }, .6);
    }
  });
}

/* ── Proceso y trayectoria ────────────────────────────────────────────── */

/** Proceso: al llegar, el hilo recorre los tres pasos y los enciende en secuencia (por tiempo, no por scroll). */
function processMotion(q, { wide }) {
  const wrap = q('[data-steps]')[0];
  if (!wrap) return undefined;
  const steps = [...wrap.querySelectorAll('[data-step]')];
  const axis = wide ? 'scaleX' : 'scaleY';
  wrap.setAttribute('data-progress', '');
  const timeline = gsap.timeline({ scrollTrigger: once(wrap, wide ? 'top 78%' : 'top 82%') })
    .from(steps, { opacity: 0, y: 26, duration: .8, stagger: .12, ease: 'power3.out' }, 0)
    .fromTo(wrap.querySelector('[data-steps-fill]'), { [axis]: 0 }, { [axis]: 1, duration: 2, ease: 'power1.inOut', transformOrigin: wide ? '0% 50%' : '50% 0%' }, .2);
  steps.forEach((step, index) => timeline.call(() => step.setAttribute('data-lit', ''), null, .2 + 2 * (steps.length > 1 ? index / (steps.length - 1) : 0) * .96));
  return () => { wrap.removeAttribute('data-progress'); steps.forEach(step => step.removeAttribute('data-lit')); };
}

/** Cuenta cada cifra desde cero hasta su valor, con su mismo formato. Devuelve la restauración. */
function recordMotion(q) {
  const section = q('[data-ej-record]')[0];
  if (!section) return () => {};
  const stats = section.querySelectorAll('[data-stat]');
  gsap.from(stats, { opacity: 0, y: 24, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: once(section, 'top 85%') });
  const restore = [...section.querySelectorAll('[data-count]')].map(element => {
    const parsed = parseCount(element.dataset.count);
    if (!parsed) return () => {};
    const final = () => { element.textContent = element.dataset.count; };
    const state = { value: 0 };
    element.textContent = parsed.format(0);
    gsap.to(state, { value: parsed.target, duration: 1.8, ease: 'power3.out', scrollTrigger: once(element, 'top 92%'), onUpdate: () => { element.textContent = parsed.format(state.value); }, onComplete: final });
    return final;
  });
  return () => restore.forEach(fn => fn());
}

/* ── Testimonios y cierre ─────────────────────────────────────────────── */

function voicesMotion(q) {
  const stage = q('[data-voices-stage]')[0];
  if (stage) gsap.from(stage.children, { opacity: 0, y: 30, duration: .9, stagger: .15, ease: 'power3.out', scrollTrigger: once(stage, 'top 82%') });
}

function closingMotion(q, { fine }, cleanups) {
  const section = q('[data-ej-closing]')[0];
  if (!section) return;
  // Culminación: el hilo desciende, los arcos se elevan desde el horizonte y la luz dorada asoma detrás del título.
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top 90%', end: 'top 25%', scrub: .5 } })
    .fromTo(section.querySelectorAll('[data-closing-thread]'), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 0%' }, 0)
    .fromTo(section.querySelectorAll('[data-closing-ring]'), { scale: .5, opacity: 0 }, { scale: 1, opacity: 1, transformOrigin: '50% 100%', stagger: .08 }, .05)
    .fromTo(section.querySelectorAll('[data-closing-glow]'), { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0 }, .1);
  const title = section.querySelector('h2');
  gsap.from(section.querySelectorAll('[data-word]'), { yPercent: 112, duration: 1.05, stagger: .05, ease: 'power4.out', scrollTrigger: once(title || section, 'top 86%') });
  gsap.from(section.querySelectorAll('[data-closing-in]'), { opacity: 0, y: 22, duration: .9, stagger: .14, delay: .25, ease: 'power3.out', scrollTrigger: once(title || section, 'top 86%') });
  const button = section.querySelector('[data-magnetic]');
  if (!fine || !button) return;
  // Botón magnético: se acerca apenas al puntero, sin dejar de estar donde se espera.
  const area = button.parentElement;
  const toX = gsap.quickTo(button, 'x', { duration: .6, ease: 'power3.out' }), toY = gsap.quickTo(button, 'y', { duration: .6, ease: 'power3.out' });
  const onMove = event => { const box = button.getBoundingClientRect(); toX((event.clientX - box.left - box.width / 2) * .18); toY((event.clientY - box.top - box.height / 2) * .28); };
  const onLeave = () => { toX(0); toY(0); };
  area.addEventListener('pointermove', onMove);
  area.addEventListener('pointerleave', onLeave);
  cleanups.push(() => { area.removeEventListener('pointermove', onMove); area.removeEventListener('pointerleave', onLeave); });
}

/** Indicador lateral: avance total y una marca por capítulo, ubicada en su posición real del recorrido.
 *  Cada marca está recorrida, activa (una sola: la sección que se está leyendo) o pendiente. */
function railMotion(q, page, cleanups) {
  const fill = q('[data-rail-fill]')[0];
  if (!fill) return;
  const ticks = q('[data-rail-tick]').map(tick => ({ tick, section: document.getElementById(tick.dataset.railTick) }));
  const place = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    ticks.forEach(({ tick, section }) => {
      tick.hidden = !section;
      if (section) tick.style.top = `${Math.min(100, (section.getBoundingClientRect().top + window.scrollY) / max * 100)}%`;
    });
  };
  gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', transformOrigin: '50% 0%', scrollTrigger: { trigger: page, start: 'top top', end: 'bottom bottom', scrub: .3, onRefresh: place } });
  // Aparece al dejar atrás el hero, para no competir con su composición.
  const hero = q('[data-ej-hero]')[0];
  if (hero) gsap.fromTo(fill.parentElement, { autoAlpha: 0 }, { autoAlpha: 1, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: hero, start: 'bottom 70%', toggleActions: 'play none none reverse' } });
  // Se oculta mientras el pie está a la vista y vuelve al subir.
  const footer = document.querySelector('.institutional-footer');
  if (footer) ScrollTrigger.create({ trigger: footer, start: 'top 85%', onToggle: self => gsap.to(fill.parentElement, { autoAlpha: self.isActive ? 0 : 1, duration: .4, overwrite: true }) });
  const chapters = ticks.filter(({ section }) => section);
  // La activa es la última sección cuyo comienzo ya superó la línea de lectura; vale también al final de la página.
  const mark = () => {
    const line = window.innerHeight * .55;
    const current = chapters.reduce((found, { section }, index) => section.getBoundingClientRect().top <= line ? index : found, 0);
    chapters.forEach(({ tick }, index) => { tick.dataset.state = index < current ? 'done' : index === current ? 'active' : 'pending'; });
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: mark });
  // Tras un recálculo (cambio de tamaño, fuentes) se marca cuando la posición ya está restaurada.
  ScrollTrigger.addEventListener('refresh', mark);
  cleanups.push(() => ScrollTrigger.removeEventListener('refresh', mark));
  place();
  mark();
}

export function choreograph(page, conditions) {
  if (!page) return undefined;
  const q = gsap.utils.selector(page);
  const cleanups = [];
  heroMotion(q, conditions, cleanups);
  differentialMotion(q);
  domeMotion(q);
  momentsMotion(q);
  cleanups.push(toolsMotion(q) || (() => {}));
  programsMotion(q, cleanups);
  cleanups.push(processMotion(q, conditions) || (() => {}));
  cleanups.push(recordMotion(q));
  voicesMotion(q);
  closingMotion(q, conditions, cleanups);
  railMotion(q, page, cleanups);
  q('[data-reveal]').forEach(element => gsap.from(element, { opacity: 0, y: 26, duration: .9, ease: 'power3.out', scrollTrigger: once(element, 'top 88%') }));
  // La sección detenida (pin) se calcula primero; el resto se ordena según su posición.
  ScrollTrigger.sort();
  return () => cleanups.forEach(fn => fn());
}
