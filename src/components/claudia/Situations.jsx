import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../../utils/gsap.js';
import { safeHref } from '../institutional/content.js';
import { ClaudiaEditable, useClaudiaCmsSection } from '../../integration/eze-cms/ClaudiaCms.jsx';
import SectionHead from './SectionHead.jsx';
import type from './type.module.css';
import styles from './Situations.module.css';

// Mismo corte que el CSS: con dos columnas el recorrido es horizontal; debajo, vertical.
const ROW = '(min-width: 960px)';

/**
 * 02 · El siguiente movimiento: dos momentos profesionales, uno por programa; cada uno es un enlace interno a su programa.
 * Progresión ligada al scroll (scrub, sin pin): un punto recorre la línea dorada y, al pasar por cada situación, esta «llega»
 * (el número se llena de dorado y el texto termina de asentarse). Horizontal en desktop, vertical en tablet y mobile.
 * Sin movimiento (o sin JS) la línea está completa y las tres situaciones se ven activas desde el inicio.
 */
export default function Situations({ content: fallback }) {
  const root = useRef(null);
  const { content } = useClaudiaCmsSection('situations', fallback);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MQ.motion, row: ROW }, (ctx) => {
        const { motion, row } = ctx.conditions;
        if (!motion) return undefined;
        const q = gsap.utils.selector(root.current);
        const wrap = q('[data-rv="list"]')[0];
        const items = q('[data-rv="item"]');
        if (!wrap || !items.length) return undefined;
        wrap.setAttribute('data-armed', '');

        gsap.from(q('[data-rv="intro"]'), {
          opacity: 0,
          y: 18,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('[data-rv="intro"]')[0], start: 'top 88%', once: true },
        });

        // Umbral de cada situación: la posición de su nodo sobre el recorrido (0 → 1), medida en el DOM.
        let thresholds = [];
        const measure = () => {
          const box = wrap.getBoundingClientRect();
          thresholds = items.map((item) => {
            const rect = item.getBoundingClientRect();
            return row ? (rect.left - box.left) / box.width : (rect.top - box.top + 30) / box.height;
          });
        };
        // «Activo»: el recorrido ya llegó. «Actual»: el momento que se está leyendo (muestra el mismo realce que el hover).
        const activate = (progress) => {
          let current = -1;
          items.forEach((item, index) => {
            const reached = progress > 0 && progress >= thresholds[index] - 0.02;
            item.toggleAttribute('data-active', reached);
            if (reached) current = index;
          });
          items.forEach((item, index) => item.toggleAttribute('data-current', index === current));
        };
        // En desktop el recorrido se fija en pantalla y avanza más despacio: da tiempo a leer ambos momentos completos.
        const pin = row && window.innerHeight >= 640;

        gsap
          .timeline({
            defaults: { ease: 'none', duration: 1 },
            scrollTrigger: {
              trigger: wrap,
              start: pin ? 'center 56%' : row ? 'top 80%' : 'top 70%',
              end: pin ? () => `+=${Math.round(window.innerHeight * 1.25)}` : row ? 'bottom 55%' : 'bottom 45%',
              pin,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              scrub: 0.9,
              onRefresh: (self) => { measure(); activate(self.progress); },
              onUpdate: (self) => activate(self.progress),
            },
          })
          .fromTo(q('[data-rv="fill"]'), row ? { scaleX: 0 } : { scaleY: 0 }, row ? { scaleX: 1 } : { scaleY: 1 }, 0)
          .fromTo(q('[data-rv="traveler"]'), row ? { left: '0%', top: 0 } : { top: '0%', left: 0 }, row ? { left: '100%' } : { top: '100%' }, 0);

        return () => {
          wrap.removeAttribute('data-armed');
          items.forEach((item) => { item.removeAttribute('data-active'); item.removeAttribute('data-current'); });
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="situaciones" className={`${type.section} ${styles.section}`} aria-labelledby="situaciones-title" data-tone="light" ref={root}>
      <div className={type.container}>
        <div className={styles.head}>
          <SectionHead eyebrow={content.eyebrow} title={content.title} id="situaciones-title" className={styles.headMain} cmsSection="situations" />
          <ClaudiaEditable sectionKey="situations" fieldPath="intro"><p className={`${type.lead} ${styles.intro}`} data-rv="intro">{content.intro.split('\n').map((line) => <span className={styles.introLine} key={line}>{line}</span>)}</p></ClaudiaEditable>
        </div>

        <div className={styles.listWrap} data-rv="list">
          <span className={styles.rail} aria-hidden="true">
            <span className={styles.railFill} data-rv="fill" />
            <span className={styles.traveler} data-rv="traveler" />
          </span>
          <ol className={styles.list}>
            {content.items.map((item, index) => (
              <li className={styles.item} key={item.number} data-rv="item">
                <span className={styles.node} aria-hidden="true" />
                <span className={styles.number} aria-hidden="true">
                  {item.number}
                </span>
                {item.descriptor && <ClaudiaEditable sectionKey="situations" fieldPath={`items.${index}.descriptor`}><p className={styles.descriptor}>{item.descriptor}</p></ClaudiaEditable>}
                <ClaudiaEditable sectionKey="situations" fieldPath={`items.${index}.label`}><h3 className={styles.label}>{item.label}</h3></ClaudiaEditable>
                <ClaudiaEditable sectionKey="situations" fieldPath={`items.${index}.text`}><p className={styles.text}>{item.text}</p></ClaudiaEditable>
                {item.actionLabel && (
                  <ClaudiaEditable sectionKey="situations" fieldPath={`items.${index}.actionLabel`}>
                    {/* El enlace cubre todo el momento (::after): toda el área lleva a su programa. */}
                    <a className={styles.action} href={safeHref(item.href, '#programas')}>
                      <span>{item.actionLabel}</span>
                      <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="M2 9h13M10 4l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                    </a>
                  </ClaudiaEditable>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
