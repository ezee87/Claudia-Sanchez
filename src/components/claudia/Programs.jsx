import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../../utils/gsap.js';
import { BOOKING_URL } from '../../data/claudia/booking.js';
import { safeHref, validItems } from '../institutional/content.js';
import { ClaudiaEditable, ClaudiaEditableCollection, useClaudiaCmsSection } from '../../integration/eze-cms/ClaudiaCms.jsx';
import SectionHead from './SectionHead.jsx';
import BookingCTA from './BookingCTA.jsx';
import type from './type.module.css';
import styles from './Programs.module.css';

/** Plenitud se reconoce por su `_id`, no por su posición: si el CMS reordena los programas, cada uno conserva su motivo. */
const isEcosystem = (item) => /plenitud/.test(item._id || '');

/** Motivo de Reconexión: un trazo que deja un plano y llega a otro más alto (transición con dirección). */
function TransitionMotif() {
  return (
    <svg className={styles.transition} viewBox="0 0 480 84" aria-hidden="true" focusable="false">
      <path className={styles.plane} d="M8 66 H230" />
      <path className={styles.plane} d="M250 18 H472" />
      <path className={styles.route} data-rv="route" pathLength="1" d="M18 66 H165 C250 66 236 18 322 18 H444" />
      <circle className={styles.origin} cx="18" cy="66" r="4.5" />
      <circle className={styles.arrivePulse} data-rv="arrive-pulse" cx="456" cy="18" r="10" />
      <g data-rv="arrive">
        <circle className={styles.arriveRing} cx="456" cy="18" r="10" />
        <circle className={styles.arriveCore} cx="456" cy="18" r="4" />
      </g>
    </svg>
  );
}

/** Motivo de Plenitud: el ecosistema de especialistas, cuatro áreas conectadas a un mismo centro. */
function EcosystemMotif({ areas, label }) {
  return (
    <div className={styles.ecosystem}>
      {/* Conexiones: una línea por fila entre las áreas y un eje vertical que las une al centro. */}
      <span className={`${styles.ecoLine} ${styles.ecoLineTop}`} data-rv="eco-line-h" aria-hidden="true" />
      <span className={`${styles.ecoLine} ${styles.ecoLineBottom}`} data-rv="eco-line-h" aria-hidden="true" />
      <span className={`${styles.ecoLine} ${styles.ecoLineAxis}`} data-rv="eco-line-v" aria-hidden="true" />
      <span className={styles.ecoCore} data-rv="eco-core" aria-hidden="true">
        <span className={styles.ecoPulse} data-rv="eco-pulse" />
      </span>
      <ul className={styles.ecoAreas} aria-label={label}>
        {areas.map((area, index) => (
          <li className={styles.ecoArea} key={index} data-rv="eco-area">
            <ClaudiaEditable sectionKey="programs" fieldPath={`ecosystem.${index}`}><span>{area}</span></ClaudiaEditable>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 04 · Dos caminos, una estrategia: Reconexión Profesional y Plenitud Profesional con igual jerarquía.
 * Un trazo común se bifurca hacia los dos paneles (la base compartida de diseño de carrera); cada panel tiene el mismo
 * sistema de filas (subgrid), de modo que nombre, descripciones, resultado y botón quedan alineados entre ambos.
 * La diferencia se cuenta con un motivo propio: la transición (Reconexión) y el ecosistema de especialistas (Plenitud).
 */
export default function Programs({ content: fallback }) {
  const root = useRef(null);
  const { content } = useClaudiaCmsSection('programs', fallback);
  const items = validItems(content.items);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MQ.motion, wide: MQ.wide }, (ctx) => {
        const { motion, wide } = ctx.conditions;
        if (!motion) return;
        const q = gsap.utils.selector(root.current);

        gsap.from(q('[data-rv="edge-line"]'), { strokeDashoffset: 1, ease: 'none', scrollTrigger: { trigger: q('[data-rv="edge-line"]')[0], start: 'top 98%', end: 'top 60%', scrub: 0.5 } });

        gsap.from(q('[data-rv="intro"]'), {
          opacity: 0,
          y: 18,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('[data-rv="intro"]')[0], start: 'top 88%', once: true },
        });

        const panels = q('[data-rv="panel"]');
        if (!panels.length) return;
        const timeline = gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: q('[data-rv="panels"]')[0], start: 'top 80%', once: true },
        });
        if (wide) {
          timeline
            .from(q('[data-rv="fork-node"]'), { opacity: 0, scale: 0.4, duration: 0.5 }, 0)
            .from(q('[data-rv="fork"]'), { strokeDashoffset: 1, duration: 1, ease: 'power2.inOut' }, 0.1);
        }
        timeline
          // clearProps devuelve el transform al CSS, para que el realce hover funcione tras la entrada.
          .from(panels, { opacity: 0, y: 32, duration: 0.95, stagger: wide ? 0.14 : 0, clearProps: 'transform,opacity' }, wide ? 0.55 : 0)
          .from(q('[data-rv="route"]'), { strokeDashoffset: 1, duration: 1.4, ease: 'power2.inOut' }, wide ? 1 : 0.4)
          .from(q('[data-rv="arrive"]'), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.6 }, wide ? 2.1 : 1.5)
          .fromTo(q('[data-rv="arrive-pulse"]'), { opacity: 0.7, scale: 1 }, { opacity: 0, scale: 2.6, transformOrigin: '50% 50%', duration: 1.1, ease: 'power2.out' }, wide ? 2.4 : 1.8)
          .from(q('[data-rv="eco-core"]'), { opacity: 0, scale: 0.3, duration: 0.5 }, wide ? 1.1 : 0.5)
          .fromTo(q('[data-rv="eco-pulse"]'), { opacity: 0.6, scale: 1 }, { opacity: 0, scale: 3, duration: 1.2, ease: 'power2.out' }, wide ? 2 : 1.4)
          .from(q('[data-rv="eco-line-v"]'), { scaleY: 0, duration: 0.6, ease: 'power2.inOut' }, wide ? 1.2 : 0.6)
          .from(q('[data-rv="eco-line-h"]'), { scaleX: 0, duration: 0.7, stagger: 0.08, ease: 'power2.inOut' }, wide ? 1.35 : 0.75)
          .from(q('[data-rv="eco-area"]'), { opacity: 0, y: 10, duration: 0.6, stagger: 0.09 }, wide ? 1.45 : 0.85);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="programas" className={styles.section} aria-labelledby="programas-title" data-tone="dark" ref={root}>
      <div className={`${type.container} ${styles.container}`}>
        <div className={styles.head}>
          <SectionHead eyebrow={content.eyebrow} title={content.title} id="programas-title" className={styles.headMain} cmsSection="programs" />
          <ClaudiaEditable sectionKey="programs" fieldPath="intro"><p className={`${type.lead} ${styles.intro}`} data-rv="intro">{content.intro}</p></ClaudiaEditable>
        </div>

        {/* Base compartida: un único trazo que se divide hacia los dos programas (solo con dos columnas). */}
        <div className={styles.fork} aria-hidden="true">
          <span className={styles.forkNode} data-rv="fork-node" />
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" focusable="false">
            <path data-rv="fork" pathLength="1" d="M500 0 V34 C500 78 250 56 250 100" />
            <path data-rv="fork" pathLength="1" d="M500 34 C500 78 750 56 750 100" />
          </svg>
        </div>

        <ClaudiaEditableCollection sectionKey="programs" collectionPath="items"><div className={styles.panels} data-rv="panels">
          {items.map((item, index) => {
            const ecosystem = isEcosystem(item);
            return (
              <ClaudiaEditableCollection key={item._id} sectionKey="programs" collectionPath="items" itemId={item._id}><article
                id={item._id}
                className={styles.panel}
                data-program={ecosystem ? 'ecosystem' : 'transition'}
                data-rv="panel"
                aria-labelledby={`${item._id}-title`}
              >
                <ClaudiaEditable sectionKey="programs" fieldPath={`items.${index}.descriptor`}><p className={styles.descriptor}>{item.descriptor}</p></ClaudiaEditable>
                <ClaudiaEditable sectionKey="programs" fieldPath={`items.${index}.name`}><h3 className={styles.name} id={`${item._id}-title`}>{item.name}</h3></ClaudiaEditable>
                <ClaudiaEditable sectionKey="programs" fieldPath={`items.${index}.summary`}><p className={styles.summary}>{item.summary}</p></ClaudiaEditable>
                <ClaudiaEditable sectionKey="programs" fieldPath={`items.${index}.support`}><p className={styles.support}>{item.support}</p></ClaudiaEditable>
                {item.differential && <ClaudiaEditable sectionKey="programs" fieldPath={`items.${index}.differential`}><p className={styles.differential}>{item.differential}</p></ClaudiaEditable>}
                {/* Sin diferencial, el motivo ocupa también esa fila: los dos paneles conservan las mismas filas. */}
                <div className={`${styles.visual} ${item.differential ? '' : styles.visualTall}`}>
                  {ecosystem ? <EcosystemMotif areas={content.ecosystem || []} label={content.ecosystemLabel} /> : <TransitionMotif />}
                </div>
                <div className={styles.result}>
                  <ClaudiaEditable sectionKey="programs" fieldPath="resultLabel"><p className={styles.resultLabel}>{content.resultLabel}</p></ClaudiaEditable>
                  <ClaudiaEditable sectionKey="programs" fieldPath={`items.${index}.result`}><p className={styles.resultText}>{item.result}</p></ClaudiaEditable>
                </div>
                <div className={styles.action}>
                  <ClaudiaEditable sectionKey="programs" fieldPath={`items.${index}.ctaHref`}>
                    <BookingCTA size="lg" label={item.ctaLabel} href={safeHref(item.ctaHref, BOOKING_URL)} className={styles.cta} />
                  </ClaudiaEditable>
                </div>
              </article></ClaudiaEditableCollection>
            );
          })}
        </div></ClaudiaEditableCollection>
      </div>

      {/* Borde inferior ondulado hacia la lavanda de los testimonios. */}
      <svg className={styles.edge} viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path className={styles.edgeFill} d="M0 90 V62 C 300 92, 620 14, 980 30 S 1320 70, 1440 40 V90 Z" />
        <path className={styles.edgeLine} data-rv="edge-line" pathLength="1" d="M0 62 C 300 92, 620 14, 980 30 S 1320 70, 1440 40" />
      </svg>
    </section>
  );
}
