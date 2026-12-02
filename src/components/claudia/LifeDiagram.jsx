import { motion } from 'motion/react';
import { ClaudiaEditable } from '../../integration/eze-cms/ClaudiaCms.jsx';
import styles from './LifeDiagram.module.css';

// Geometría en % del lado del diagrama: cuatro nodos en rombo (L arriba, I derecha, F abajo, E izquierda).
const RADIUS = 35;
const NODE = 21;
const START = -90;

function polar(index, count, radius) {
  const angle = ((START + (360 / count) * index) * Math.PI) / 180;
  return { x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) };
}

const NODE_REST = { scale: 1, backgroundColor: '#fbfaf7', color: '#1b1a44', borderColor: '#1b1a44' };
const NODE_ACTIVE = { scale: 1.08, backgroundColor: '#1b1a44', color: '#d5a64a', borderColor: '#1b1a44' };

/** Inicial visible en el nodo; si el CMS aún no tiene `letter`, se usa la primera letra del nombre. */
export const dimensionLetter = (dimension) => (dimension.letter || dimension.label || '').trim().charAt(0).toUpperCase();

/**
 * Diagrama del método LIFE: composición SVG (líneas, dibujadas con GSAP) + un botón DOM real por dimensión (estado con Motion).
 * Las dimensiones no son etapas: sin numeración. Cada botón resalta su dimensión en la lista que acompaña al diagrama.
 */
export default function LifeDiagram({ dimensions, selected, onSelect, cmsSection, hubLabel, itemId }) {
  const points = dimensions.map((_, index) => polar(index, dimensions.length, RADIUS));
  const shape = points.map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`);

  return (
    <div className={styles.diagram} data-life="diagram">
      <svg className={styles.svg} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <polygon className={styles.shape} points={shape.join(' ')} />
        <circle className={styles.ring} data-life="draw" pathLength="1" cx="50" cy="50" r="47.5" />
        {points.map((point, index) => {
          const next = points[(index + 1) % points.length];
          const activeIndex = dimensions.findIndex(({ id }) => id === selected);
          const lit = activeIndex >= 0 && (index === activeIndex || (index + 1) % points.length === activeIndex);
          return (
            <line
              className={`${styles.edge} ${lit ? styles.edgeActive : ''}`}
              data-life="draw-edge"
              pathLength="1"
              key={`edge-${dimensions[index].id}`}
              x1={point.x}
              y1={point.y}
              x2={next.x}
              y2={next.y}
            />
          );
        })}
        {points.map((point, index) => (
          <line
            className={`${styles.spoke} ${selected === dimensions[index].id ? styles.spokeActive : ''}`}
            data-life="draw-spoke"
            pathLength="1"
            key={`spoke-${dimensions[index].id}`}
            x1="50"
            y1="50"
            x2={point.x}
            y2={point.y}
          />
        ))}
        <circle className={styles.hubRing} data-life="draw" pathLength="1" cx="50" cy="50" r="15.5" />
      </svg>

      <div className={styles.hub} data-life="hub">
        <ClaudiaEditable sectionKey={cmsSection} fieldPath="hubLabel"><span>{hubLabel}</span></ClaudiaEditable>
      </div>

      {dimensions.map((dimension, index) => {
        const { x, y } = points[index];
        const isSelected = selected === dimension.id;
        return (
          <span
            className={styles.slot}
            data-life="node"
            key={dimension.id}
            style={{ left: `${x - NODE / 2}%`, top: `${y - NODE / 2}%`, width: `${NODE}%` }}
          >
            <motion.button
              type="button"
              className={styles.node}
              aria-pressed={isSelected}
              aria-controls={itemId(dimension)}
              aria-label={dimension.label}
              onClick={() => onSelect(isSelected ? null : dimension.id)}
              initial={false}
              animate={isSelected ? NODE_ACTIVE : NODE_REST}
              whileHover={isSelected ? undefined : { scale: 1.05, borderColor: '#d5a64a' }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            >
              <ClaudiaEditable sectionKey={cmsSection} fieldPath={`dimensions.${index}.letter`}><span aria-hidden="true">{dimensionLetter(dimension)}</span></ClaudiaEditable>
            </motion.button>
          </span>
        );
      })}
    </div>
  );
}
