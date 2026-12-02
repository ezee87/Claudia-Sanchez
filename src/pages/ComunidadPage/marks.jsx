import { DISCS, EDGES, EDGE_OPACITY, NODES, ORBITS, edgePath, ellipsePath } from './constellation';
import styles from './ComunidadPage.module.css';

/*
 * Piezas gráficas decorativas de Comunidad (todas aria-hidden: el contenido está en el texto).
 * - Constellation: el hero. Trayectorias individuales que se acercan a un punto de encuentro.
 * - PairMark: LifePlacement. Dos círculos que se superponen y un punto común: el mismo lenguaje, en pequeño.
 * - Immersion: Conscious Leadership Retreat. Anillos finos y dos puntos en órbita lenta, con el mismo trazo que el hero.
 * Los atributos data-* son los ganchos de movimiento de motion.js; sin JavaScript o con movimiento reducido
 * se ve la composición completa y quieta.
 */

const NODE_SHAPES = {
  ivory: r => <circle className={styles.nodeIvory} r={r} />,
  lavender: r => <circle className={styles.nodeLavender} r={r} />,
  navy: r => <circle className={styles.nodeNavy} r={r} />,
  goldRing: r => <circle className={styles.nodeGoldRing} r={r} />,
  meet: r => <>
    <circle className={styles.meetRing} r={r * 2.5} />
    <circle className={styles.meetDot} r={r} />
  </>,
};

/** Arco dorado que acompaña a un nodo (un guiño, no un anillo completo). */
const arcPath = r => {
  const R = r + 8, a0 = -125 * Math.PI / 180, a1 = -35 * Math.PI / 180;
  return `M${(R * Math.cos(a0)).toFixed(1)} ${(R * Math.sin(a0)).toFixed(1)}A${R} ${R} 0 0 1 ${(R * Math.cos(a1)).toFixed(1)} ${(R * Math.sin(a1)).toFixed(1)}`;
};

export function Constellation({ className = '', ...rest }) {
  return <svg className={`${styles.constellation} ${className}`} viewBox="50 50 540 540" aria-hidden="true" focusable="false" data-constellation {...rest}>
    <g data-layer="back">
      <g className={styles.discs}>
        {DISCS.map((disc, index) => <circle key={index} className={styles.disc} cx={disc.x} cy={disc.y} r={disc.r} data-disc />)}
      </g>
      <g className={styles.orbits}>
        {ORBITS.map((orbit, index) => {
          const center = NODES[NODES.length - 1];
          return <g key={index} className={index ? styles.turnB : styles.turnA}>
            <path className={orbit.tone === 'gold' ? styles.orbitGold : styles.orbitNavy} d={ellipsePath(center.x, center.y, orbit.rx, orbit.ry)} transform={`rotate(${orbit.tilt} ${center.x} ${center.y})`} pathLength="1" data-orbit />
          </g>;
        })}
      </g>
    </g>
    <g data-layer="front">
      {EDGES.map((edge, index) => <path key={index} className={`${styles.edge} ${styles[`edge_${edge.tone}`]}`} d={edgePath(NODES[edge.a], NODES[edge.b], edge.bend)} strokeOpacity={EDGE_OPACITY[edge.tone]} pathLength="1" data-edge />)}
      {NODES.map((node, index) => <g key={index} transform={`translate(${node.x} ${node.y})`} data-pos>
        <g data-pop>
          {NODE_SHAPES[node.tone](node.r)}
          {node.arc && <path className={styles.nodeArc} d={arcPath(node.r)} />}
        </g>
      </g>)}
    </g>
  </svg>;
}

/** LifePlacement: dos círculos que se superponen, con un punto común y una trayectoria que se acerca. */
export function PairMark({ className = '' }) {
  return <svg className={`${styles.glyphSvg} ${className}`} viewBox="0 0 132 88" aria-hidden="true" focusable="false" data-glyph>
    <circle className={styles.pairCircle} cx="50" cy="44" r="32" data-draw />
    <circle className={styles.pairCircle} cx="82" cy="44" r="32" data-draw />
    <path className={styles.pairHair} d="M66 44Q98 34 119 72" data-draw />
    <circle className={styles.pairNode} cx="119" cy="72" r="4.5" data-node />
    <circle className={styles.pairDot} cx="66" cy="44" r="3.6" data-node />
  </svg>;
}

/** Conscious Leadership Retreat: anillos finos, uno en dorado, y dos puntos que los recorren muy despacio. */
export function Immersion({ className = '' }) {
  return <svg className={`${styles.glyphSvg} ${className}`} viewBox="0 0 400 400" aria-hidden="true" focusable="false" data-glyph>
    <circle className={styles.ring} style={{ '--i': 0 }} cx="200" cy="200" r="144" data-draw />
    <circle className={`${styles.ring} ${styles.ringGold}`} cx="200" cy="200" r="100" data-draw />
    <circle className={styles.ring} style={{ '--i': 2 }} cx="200" cy="200" r="58" data-draw />
    <g className={styles.sweepA}><circle className={styles.dotGold} cx="100" cy="200" r="6.5" data-node /></g>
    <g className={styles.sweepB}><circle className={styles.dotIvory} cx="344" cy="200" r="4.5" data-node /></g>
    <circle className={styles.ringCore} cx="200" cy="200" r="4.5" data-node />
  </svg>;
}
