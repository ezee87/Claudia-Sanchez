import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../../utils/gsap.js';
import { LINKEDIN_SOURCE_LABEL } from '../../data/claudia/careerTestimonials.js';
import { careerTestimonialsFallback } from '../../data/claudia/landingCms.js';
import { validItems } from '../institutional/content.js';
import { linkedInSource } from '../../utils/safeUrl.js';
import { ClaudiaEditableCollection, useClaudiaCmsSection, useClaudiaHiddenSections } from '../../integration/eze-cms/ClaudiaCms.jsx';
import SectionHead from './SectionHead.jsx';
import type from './type.module.css';
import styles from './CareerTestimonials.module.css';

/**
 * 05 · Testimonios reales: primera mitad del cierre. Dos tarjetas con la misma jerarquía (en mobile, una columna) que
 * descansan sobre el inicio de la banda navy del CTA final, para leerse como un único cierre. Sin carrusel ni tarjetas
 * vacías: se muestran solo los testimonios con contenido. Las citas son textuales y enlazan a las recomendaciones de LinkedIn.
 */
export default function CareerTestimonials({ content: fallback }) {
  const root = useRef(null);
  const { content } = useClaudiaCmsSection('career-testimonials', careerTestimonialsFallback(fallback));
  const items = validItems(content.items).filter((item) => item.quote && item.author);
  // Las tarjetas solo se apoyan en la banda navy si el cierre (sección closing) se muestra a continuación.
  const joined = !useClaudiaHiddenSections().has('closing');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root.current);
        q('[data-rv="card"]').forEach((card, index) => {
          gsap.from(card, {
            opacity: 0,
            y: 34,
            scale: 0.985,
            clearProps: 'transform,opacity',
            duration: 1,
            delay: index % 2 ? 0.12 : 0,
            ease: 'power3.out',
            scrollTrigger: { trigger: card, start: 'top 90%', once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="testimonios" className={`${type.section} ${styles.section}`} aria-labelledby="testimonios-title" data-tone="light" data-joined={joined ? '' : undefined} ref={root}>
      <div className={type.container}>
        <div className={styles.head}>
          <SectionHead eyebrow={content.eyebrow} title={content.title} id="testimonios-title" className={styles.headMain} cmsSection="career-testimonials" />
        </div>

        <ClaudiaEditableCollection sectionKey="career-testimonials" collectionPath="items"><div className={styles.grid}>
          {items.map((item) => (
            <ClaudiaEditableCollection key={item._id} sectionKey="career-testimonials" collectionPath="items" itemId={item._id}><figure className={styles.card} data-rv="card">
              <div className={styles.person}>
                <img src={item.image} alt={item.alt} width="100" height="100" loading="lazy" decoding="async" />
                <figcaption>
                  <strong>{item.author}</strong>
                  <span>{item.role}</span>
                  {item.programLabel && <small className={styles.program}>{item.programLabel}</small>}
                </figcaption>
              </div>
              <blockquote lang={item.lang}>“{item.quote}”</blockquote>
              {linkedInSource(item.linkedinUrl) && <a className={styles.source} href={linkedInSource(item.linkedinUrl)} target="_blank" rel="noopener noreferrer">
                <i aria-hidden="true">in</i>
                <span>{item.sourceLabel || LINKEDIN_SOURCE_LABEL}</span>
                <b aria-hidden="true">↗</b>
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>}
            </figure></ClaudiaEditableCollection>
          ))}
        </div></ClaudiaEditableCollection>
      </div>
    </section>
  );
}
