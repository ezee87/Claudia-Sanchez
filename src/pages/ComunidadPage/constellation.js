/*
 * Geometría de la constelación del hero de Comunidad (lienzo de 640 × 640; el svg muestra el recuadro 50 50 540 540).
 * Seis trayectorias individuales y un punto de encuentro (dorado) que no está en el centro del lienzo: cada nodo
 * tiene su tamaño, su ritmo y su tono; unas pocas conexiones curvas los relacionan. Detrás, dos comunidades se
 * superponen y el punto de encuentro queda en la zona común. Los datos se usan tanto para dibujar la versión estática
 * (servidor, movimiento reducido) como para mover los nodos sobre trayectorias suaves y recalcular las líneas.
 */

// tone: aspecto del nodo · amp: radio de la deriva (unidades del lienzo) · period: segundos por vuelta · phase: desfase.
export const NODES = [
  { x: 112, y: 452, r: 9, tone: 'lavender', amp: 6, period: 29, phase: .6 },
  { x: 186, y: 214, r: 15, tone: 'ivory', amp: 7, period: 33, phase: 2.1 },
  { x: 338, y: 104, r: 7, tone: 'goldRing', amp: 5, period: 25, phase: 4 },
  { x: 520, y: 190, r: 11, tone: 'navy', amp: 6, period: 31, phase: 1.2 },
  { x: 548, y: 432, r: 18, tone: 'ivory', arc: true, amp: 7, period: 35, phase: 5.1 },
  { x: 292, y: 560, r: 10, tone: 'lavender', amp: 6, period: 27, phase: 3.3 },
  { x: 352, y: 334, r: 10, tone: 'meet', amp: 2.5, period: 41, phase: 0 },
];
export const MEET = NODES.length - 1;

// Dos comunidades que se superponen; el punto de encuentro queda dentro de la zona común.
export const DISCS = [
  { x: 400, y: 338, r: 112 },
  { x: 298, y: 326, r: 98 },
];

// Órbitas muy tenues: elipses inclinadas alrededor del punto de encuentro.
export const ORBITS = [
  { rx: 250, ry: 118, tilt: -28, tone: 'navy' },
  { rx: 152, ry: 236, tilt: 34, tone: 'gold' },
];

// bend: curvatura (fracción de la distancia, con signo) · tone: peso de la línea.
export const EDGES = [
  { a: 0, b: 1, bend: .16, tone: 'soft' },
  { a: 1, b: 2, bend: .2, tone: 'soft' },
  { a: 2, b: 3, bend: -.18, tone: 'soft' },
  { a: 3, b: 4, bend: .22, tone: 'soft' },
  { a: 4, b: 5, bend: .18, tone: 'soft' },
  { a: 1, b: MEET, bend: -.14, tone: 'gold' },
  { a: 3, b: MEET, bend: .15, tone: 'mid' },
  { a: 5, b: MEET, bend: .14, tone: 'mid' },
  { a: 0, b: MEET, bend: -.1, tone: 'mid' },
];

export const EDGE_OPACITY = { soft: .17, mid: .3, gold: .8 };

const f = n => n.toFixed(1);

/** Curva cuadrática entre dos puntos; el punto de control se desplaza en perpendicular. */
export function edgePath(p, q, bend) {
  const dx = q.x - p.x, dy = q.y - p.y;
  return `M${f(p.x)} ${f(p.y)}Q${f((p.x + q.x) / 2 - dy * bend)} ${f((p.y + q.y) / 2 + dx * bend)} ${f(q.x)} ${f(q.y)}`;
}

/** Elipse como trazo (con pathLength=1 se dibuja con un dash unitario, sea cual sea su tamaño). */
export function ellipsePath(cx, cy, rx, ry) {
  return `M${f(cx - rx)} ${f(cy)}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
}

export const distance = (p, q) => Math.hypot(q.x - p.x, q.y - p.y);

/**
 * Posición de un nodo `t` segundos después del reposo: una curva cerrada suave (Lissajous) que parte exactamente de su
 * posición base, así que al empezar o reanudar no hay saltos.
 */
export function positionAt(node, t) {
  const w = (2 * Math.PI) / node.period;
  return {
    x: node.x + node.amp * (Math.cos(w * t + node.phase) - Math.cos(node.phase)),
    y: node.y + node.amp * .8 * (Math.sin(w * .83 * t + node.phase * 1.7) - Math.sin(node.phase * 1.7)),
  };
}
