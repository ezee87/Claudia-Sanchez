import { gsap, ScrollTrigger } from '../../utils/gsap';
import { EDGES, EDGE_OPACITY, NODES, distance, edgePath, positionAt } from './constellation';

/*
 * Movimiento propio de Comunidad (la coreografía común —cúpulas, hilo, cierre, avance— sigue siendo la de Ejecutivos).
 * Hero: entrada de ~2,3 s; después la constelación respira (deriva muy lenta de los nodos, con las líneas siguiéndolos),
 * responde apenas al cursor (solo desktop) y se aleja suavemente al salir de la pantalla.
 * Nada bloquea el scroll. Todo se ejecuta únicamente con prefers-reduced-motion: no-preference.
 */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Bucle de la deriva. Solo trabaja mientras el hero está a la vista y la entrada terminó; el tiempo se acumula únicamente
 * entonces (sin saltos al reanudar), a ~30 cuadros por segundo: son 7 transformaciones y 9 trazos por cuadro.
 */
function drift(svg, state, cleanups) {
  const places = [...svg.querySelectorAll('[data-pos]')];
  const lines = [...svg.querySelectorAll('[data-edge]')];
  const rest = EDGES.map(edge => distance(NODES[edge.a], NODES[edge.b]));
  const points = NODES.map(node => ({ x: node.x, y: node.y }));
  let frame = 0, last = 0, time = 0;

  const step = now => {
    frame = requestAnimationFrame(step);
    if (!state.live || !state.ready) { last = 0; return; }
    if (!last) last = now;
    const dt = now - last;
    if (dt < 33) return;
    last = now;
    time += Math.min(dt, 100) / 1000;
    NODES.forEach((node, index) => {
      const point = positionAt(node, time);
      points[index] = point;
      places[index].setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`);
    });
    EDGES.forEach((edge, index) => {
      const a = points[edge.a], b = points[edge.b];
      lines[index].setAttribute('d', edgePath(a, b, edge.bend));
      // Más cerca, más presente; más lejos, más tenue.
      lines[index].setAttribute('stroke-opacity', (EDGE_OPACITY[edge.tone] * clamp(rest[index] / distance(a, b), .72, 1.3)).toFixed(3));
    });
  };

  frame = requestAnimationFrame(step);
  cleanups.push(() => {
    cancelAnimationFrame(frame);
    NODES.forEach((node, index) => places[index]?.setAttribute('transform', `translate(${node.x} ${node.y})`));
    EDGES.forEach((edge, index) => {
      lines[index]?.setAttribute('d', edgePath(NODES[edge.a], NODES[edge.b], edge.bend));
      lines[index]?.setAttribute('stroke-opacity', EDGE_OPACITY[edge.tone]);
    });
  });
}

/** Respuesta al cursor: dos planos de profundidad que se desplazan unas pocas unidades, sin seguir al puntero de cerca. */
function pointer(hero, svg, cleanups) {
  const back = svg.querySelector('[data-layer="back"]');
  const front = svg.querySelector('[data-layer="front"]');
  const to = (target, amount) => ({ x: gsap.quickTo(target, 'x', { duration: 1.6, ease: 'power3.out' }), y: gsap.quickTo(target, 'y', { duration: 1.6, ease: 'power3.out' }), amount });
  const planes = [to(back, 7), to(front, 15)];
  const onMove = event => {
    const box = hero.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5, y = (event.clientY - box.top) / box.height - .5;
    planes.forEach(plane => { plane.x(x * plane.amount); plane.y(y * plane.amount * .7); });
  };
  const onLeave = () => planes.forEach(plane => { plane.x(0); plane.y(0); });
  hero.addEventListener('pointermove', onMove);
  hero.addEventListener('pointerleave', onLeave);
  cleanups.push(() => { hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave); });
}

export function heroMotion(page, { wide, fine }, cleanups) {
  const hero = page.querySelector('[data-cs-hero]');
  const svg = hero?.querySelector('[data-constellation]');
  if (!hero || !svg) return;
  const part = selector => hero.querySelectorAll(selector);
  const state = { live: true, ready: false };
  svg.setAttribute('data-live', '');

  const orbits = [...part('[data-orbit]')];
  const lines = [...part('[data-edge]')];
  gsap.set([...orbits, ...lines], { strokeDasharray: 1, strokeDashoffset: 1 });

  // Entrada: el texto sube desde su máscara y, en paralelo, la constelación se organiza (comunidades → órbitas →
  // conexiones → nodos). Termina sin movimientos bruscos; después sigue sola.
  gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => { gsap.set([...orbits, ...lines], { clearProps: 'strokeDasharray,strokeDashoffset' }); state.ready = true; },
  })
    .from(part('[data-word]'), { yPercent: 112, duration: 1.1, ease: 'power4.out', stagger: .05 }, .15)
    .from(part('[data-hero-in]'), { opacity: 0, y: 20, duration: .9, stagger: .12 }, .35)
    .from(part('[data-hero-thread]'), { scaleX: 0, transformOrigin: 'left center', duration: 1.6, ease: 'power3.inOut' }, .9)
    .from(part('[data-disc]'), { opacity: 0, scale: .9, transformOrigin: '50% 50%', duration: 1.5, ease: 'power2.out', stagger: .15 }, .2)
    .to(orbits, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', stagger: .2 }, .3)
    .to(lines, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: .07 }, .6)
    .from(part('[data-pop]'), { scale: 0, transformOrigin: '50% 50%', duration: .7, ease: 'back.out(1.7)', stagger: .09 }, .45);

  // Al salir, el texto se aparta y la constelación se aleja un poco: la cúpula de la siguiente sección ya sube sobre ella.
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .5 } })
    .to(part('[data-hero-copy]'), { yPercent: -8, opacity: .4 }, 0)
    .to(part('[data-hero-visual]'), { scale: .88, yPercent: -7, opacity: .3, transformOrigin: '50% 40%' }, 0);

  // La deriva se detiene fuera de pantalla.
  ScrollTrigger.create({
    trigger: hero, start: 'top bottom', end: 'bottom top',
    onToggle: self => { state.live = self.isActive; svg.toggleAttribute('data-live', self.isActive); },
  });
  // Deriva continua y respuesta al cursor: solo en pantallas anchas. En tablet y móvil la composición se queda quieta
  // tras la entrada (menos trabajo para el dispositivo, y la lectura no compite con el movimiento).
  if (wide) drift(svg, state, cleanups);
  if (wide && fine) pointer(hero, svg, cleanups);

  // El indicador lateral aparece al dejar atrás el hero, para no competir con su composición.
  const rail = page.querySelector('[data-rail]');
  if (rail) gsap.fromTo(rail, { autoAlpha: 0 }, { autoAlpha: 1, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: hero, start: 'bottom 70%', toggleActions: 'play none none reverse' } });
}

/** Detalles gráficos de las experiencias: se dibujan al llegar y solo se mueven mientras están a la vista. */
export function glyphMotion(page) {
  page.querySelectorAll('[data-glyph]').forEach(glyph => {
    const strokes = [...glyph.querySelectorAll('[data-draw]')];
    strokes.forEach(stroke => {
      const length = typeof stroke.getTotalLength === 'function' ? stroke.getTotalLength() : 0;
      gsap.set(stroke, { strokeDasharray: length, strokeDashoffset: length });
    });
    gsap.timeline({ scrollTrigger: { trigger: glyph, start: 'top 88%', toggleActions: 'play none none none' } })
      .to(strokes, { strokeDashoffset: 0, duration: 1.4, stagger: .08, ease: 'power2.inOut' }, 0)
      .from(glyph.querySelectorAll('[data-node]'), { scale: 0, transformOrigin: '50% 50%', duration: .55, stagger: .08, ease: 'back.out(2)' }, '-=.9');
    ScrollTrigger.create({ trigger: glyph, start: 'top bottom', end: 'bottom top', onToggle: self => glyph.toggleAttribute('data-live', self.isActive) });
  });
}
