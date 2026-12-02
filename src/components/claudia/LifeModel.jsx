import { useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP, MQ } from '../../utils/gsap.js';
import { lifeFallback } from '../../data/claudia/landingCms.js';
import { ClaudiaEditable, useClaudiaCmsSection } from '../../integration/eze-cms/ClaudiaCms.jsx';
import SectionHead from './SectionHead.jsx';
import LifeDiagram, { dimensionLetter } from './LifeDiagram.jsx';
import type from './type.module.css';
import styles from './LifeModel.module.css';

const itemId = (dimension) => `life-${dimension.id}`;

/** Radio vertical (px) de la cúpula, leído de su border-radius (mismo recurso que el contacto de Inicio). */
function domeRadius(element) {
  const [horizontal, vertical] = getComputedStyle(element).borderTopLeftRadius.split(' ');
  return parseFloat(vertical ?? horizontal) || 0;
}

/**
 * 03 · Método LIFE: sección propia y compacta. Las cuatro dimensiones se leen siempre en la lista (sin depender de un clic)
 * y el diagrama las relaciona: al tocar un nodo, o al pasar el puntero por una dimensión, ambos se resaltan juntos.
 * GSAP dibuja el diagrama al entrar (M03) y revela la lista; Motion gestiona solo el estado de los nodos (M11).
 */
export default function LifeModel({ content: fallback }) {
  const root = useRef(null);
  const { content } = useClaudiaCmsSection('life', lifeFallback(fallback));
  const [selected, setSelected] = useState(null);
  // Activación secuencial L → I → F → E según el avance de lectura de la lista; la selección manual siempre manda.
  const [auto, setAuto] = useState(null);
  const active = selected ?? auto;
  const dimensionIds = content.dimensions.map(({ id }) => id).join('|');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MQ.motion, wide: MQ.wide }, (ctx) => {
        const { motion, wide } = ctx.conditions;
        if (!motion) return;
        const q = gsap.utils.selector(root.current);
        const diagram = q('[data-life="diagram"]')[0];
        if (diagram) {
          gsap
            .timeline({
              defaults: { ease: 'power2.inOut' },
              scrollTrigger: { trigger: diagram, start: 'top 80%', once: true },
            })
            .from(q('[data-life="draw"]'), { strokeDashoffset: 1, duration: 1.4, stagger: 0.2 }, 0)
            .from(q('[data-life="hub"]'), { opacity: 0, scale: 0.85, duration: 0.8, ease: 'power3.out' }, 0.2)
            .from(q('[data-life="draw-spoke"]'), { strokeDashoffset: 1, duration: 1, stagger: 0.12 }, 0.45)
            .from(q('[data-life="node"]'), { opacity: 0, scale: 0.8, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, 0.8)
            .from(q('[data-life="draw-edge"]'), { strokeDashoffset: 1, duration: 1, stagger: 0.1 }, 1.1);
        }

        // Hilo dorado que baja hasta el antetítulo: continúa el recorrido de «El siguiente movimiento».
        gsap.from(q('[data-rv="thread"]'), {
          scaleY: 0,
          transformOrigin: 'center top',
          duration: 1.1,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: root.current, start: 'top 82%', once: true },
        });

        // El scroll recorre L → I → F → E: resalta a la vez la letra del diagrama y su dimensión en la matriz.
        // En desktop, si la matriz entra completa en pantalla, el bloque se fija mientras se recorren las cuatro.
        const ids = dimensionIds.split('|');
        const list = q('[data-rv="dimensions"]')[0];
        const layout = q('[data-rv="layout"]')[0];
        const canPin = wide && list && layout && list.offsetHeight + 120 <= window.innerHeight;
        const pick = (progress) => ids[Math.min(ids.length - 1, Math.floor(progress * ids.length))];
        ScrollTrigger.create({
          trigger: canPin ? layout : list,
          start: canPin ? 'bottom bottom-=32' : 'top 66%',
          end: canPin ? () => `+=${Math.round(window.innerHeight * 1.5)}` : 'bottom 42%',
          pin: canPin ? layout : false,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => setAuto(ids[0]),
          onUpdate: (self) => setAuto(pick(self.progress)),
          onLeaveBack: () => setAuto(null),
        });

        // Declaración: la cúpula navy se abre con el scroll y las palabras se encienden a medida que se leen.
        const statement = q('[data-rv="statement"]')[0];
        if (statement) {
          const backdrop = statement.querySelector('[data-rv="dome"]');
          const shape = (side, rx, ry) => `inset(0px ${side}px 0px ${side}px round ${rx}px ${rx}px 0px 0px / ${ry}px ${ry}px 0px 0px)`;
          const closed = () => { const width = statement.clientWidth; const side = width * (wide ? 0.28 : 0.1); const radius = (width - side * 2) / 2; return shape(side, radius, radius); };
          const open = () => shape(0, statement.clientWidth / 2, domeRadius(statement));
          gsap.fromTo(backdrop, { clipPath: closed }, { clipPath: open, ease: 'none', scrollTrigger: { trigger: statement, start: 'top bottom', end: wide ? 'top 30%' : 'top 62%', scrub: 0.6, invalidateOnRefresh: true } });
          gsap.fromTo(q('[data-rv="word"]'), { opacity: 0.3 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: statement, start: wide ? 'top 62%' : 'top 75%', end: wide ? 'bottom 70%' : 'center 45%', scrub: 0.5 } });
          gsap.from(q('[data-rv="statement-thread"]'), { scaleY: 0, transformOrigin: 'center top', ease: 'none', scrollTrigger: { trigger: statement, start: 'bottom 95%', end: 'bottom 55%', scrub: 0.5 } });
        }

        gsap.from(q('[data-rv="intro"]'), {
          opacity: 0,
          y: 18,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('[data-rv="intro"]')[0], start: 'top 88%', once: true },
        });
        gsap.from(q('[data-rv="dimension"]'), {
          opacity: 0,
          y: 18,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('[data-rv="dimensions"]')[0], start: 'top 85%', once: true },
        });
      });
      return () => {
        mm.revert();
        setAuto(null);
      };
    },
    { scope: root, dependencies: [dimensionIds] },
  );

  // La primera oración de la declaración va en dorado cursiva (eco de la segunda línea del hero).
  // Cada salto de línea del copy es una línea propia; sin saltos, se separa solo la primera oración.
  const statement = content.statement || '';
  const split = statement.indexOf('. ') + 1;
  const sentences = statement.includes('\n')
    ? statement.split('\n').map((line) => line.trim()).filter(Boolean)
    : split > 0 ? [statement.slice(0, split), statement.slice(split + 1)] : [statement];

  const onKeyDown = (event) => {
    if (event.key === 'Escape' && selected) setSelected(null);
  };

  return (
    <section id="metodo-life" className={styles.band} aria-labelledby="life-title" data-tone="white" ref={root}>
      <div className={type.container}>
        <div className={styles.layout} onKeyDown={onKeyDown} data-rv="layout">
          <div className={styles.copy}>
            <span className={styles.thread} data-rv="thread" aria-hidden="true" />
            <SectionHead eyebrow={content.eyebrow} title={content.title} id="life-title" className={styles.head} cmsSection="life" />
            <ClaudiaEditable sectionKey="life" fieldPath="intro">
              <div className={styles.intro} data-rv="intro">
                {content.intro.split('\n\n').map((paragraph) => <p className={type.lead} key={paragraph}>{paragraph}</p>)}
              </div>
            </ClaudiaEditable>
          </div>

          <div className={styles.stage}>
            <LifeDiagram dimensions={content.dimensions} selected={active} onSelect={setSelected} cmsSection="life" hubLabel={content.hubLabel} itemId={itemId} />
          </div>

          <ul className={styles.dimensions} data-rv="dimensions">
            {content.dimensions.map((dimension, index) => (
              <li
                className={styles.dimension}
                id={itemId(dimension)}
                key={dimension.id}
                data-rv="dimension"
                data-active={active === dimension.id ? '' : undefined}
              >
                <span className={styles.letter} aria-hidden="true">{dimensionLetter(dimension)}</span>
                <div className={styles.dimensionBody}>
                  <ClaudiaEditable sectionKey="life" fieldPath={`dimensions.${index}.label`}><h3 className={styles.name}>{dimension.label}</h3></ClaudiaEditable>
                  {dimension.question && <ClaudiaEditable sectionKey="life" fieldPath={`dimensions.${index}.question`}><p className={styles.question}>{dimension.question}</p></ClaudiaEditable>}
                  <ClaudiaEditable sectionKey="life" fieldPath={`dimensions.${index}.text`}><p className={styles.text}>{dimension.text}</p></ClaudiaEditable>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {statement && (
        <div className={styles.statement} data-rv="statement" data-tone="dark">
          <span className={styles.dome} data-rv="dome" aria-hidden="true" />
          <div className={`${type.container} ${styles.statementInner}`}>
            <ClaudiaEditable sectionKey="life" fieldPath="statement">
              <blockquote className={styles.statementText}>
                {sentences.map((sentence, sentenceIndex) => (
                  <span key={sentenceIndex} className={sentenceIndex === 0 && sentences.length > 1 ? styles.statementLead : styles.statementBody}>
                    {sentence.split(' ').map((word, wordIndex) => <span key={wordIndex} data-rv="word">{word} </span>)}
                  </span>
                ))}
              </blockquote>
            </ClaudiaEditable>
          </div>
          <span className={styles.statementThread} data-rv="statement-thread" aria-hidden="true" />
        </div>
      )}
    </section>
  );
}
