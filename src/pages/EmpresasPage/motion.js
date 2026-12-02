import { gsap } from '../../utils/gsap';

/*
 * Movimiento propio de Empresas; el resto (hero, cúpulas, revelado de los programas, herramientas, testimonios, cierre e
 * indicador lateral) lo resuelve la coreografía compartida de Ejecutivos con el mismo lenguaje.
 * - La bifurcación de «Momento de la organización» se traza al llegar y las dos situaciones suben juntas.
 * - Los cuatro momentos y los tres pasos del proceso aparecen escalonados una sola vez: revelados breves que nunca
 *   dejan contenido apagado ni dependen del scroll para completarse.
 * Solo se ejecuta con prefers-reduced-motion: no-preference. Todo usa `from` sobre el estado final visible, así que sin
 * JavaScript el contenido se lee completo.
 */

const once = (trigger, start = 'top 84%') => ({ trigger, start, toggleActions: 'play none none none' });

function drawable(nodes) {
  const strokes = [...nodes];
  strokes.forEach(stroke => {
    const length = typeof stroke.getTotalLength === 'function' ? stroke.getTotalLength() : 0;
    gsap.set(stroke, { strokeDasharray: length, strokeDashoffset: length });
  });
  return strokes;
}

function forkMotion(q) {
  const section = q('[data-em-moments]')[0];
  if (!section) return;
  const options = section.querySelectorAll('[data-option]');
  const fork = section.querySelector('[data-fork]');
  const visible = fork && getComputedStyle(fork).display !== 'none';
  const timeline = gsap.timeline({ scrollTrigger: once(visible ? fork : section) });
  if (visible) {
    const strokes = drawable(fork.querySelectorAll('[data-draw]'));
    timeline.to(strokes[0], { strokeDashoffset: 0, duration: .4, ease: 'power2.in' }, 0)
      .to(strokes.slice(1), { strokeDashoffset: 0, duration: .8, ease: 'power2.out' }, .35);
  }
  timeline.from(options, { opacity: 0, y: 24, duration: .8, stagger: .1, ease: 'power3.out' }, visible ? .4 : 0);
}

/** Revelado escalonado de una lista: cada elemento sube apenas y aparece; dura menos de un segundo y medio en total. */
function cascade(q, listSelector, itemSelector) {
  q(listSelector).forEach(list => {
    const items = list.querySelectorAll(itemSelector);
    if (items.length) gsap.from(items, { opacity: 0, y: 18, duration: .75, stagger: .12, ease: 'power3.out', scrollTrigger: once(list) });
  });
}

export function companyMotion(page) {
  if (!page) return undefined;
  const q = gsap.utils.selector(page);
  forkMotion(q);
  cascade(q, '[data-phases]', '[data-phase]');
  cascade(q, '[data-em-steps]', '[data-em-step]');
  return undefined;
}
