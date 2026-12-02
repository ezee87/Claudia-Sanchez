import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../../utils/gsap.js';
import { BOOKING_URL } from '../../data/claudia/booking.js';
import { CLOSING_ANCHOR, closingFallback } from '../../data/claudia/landingCms.js';
import { ClaudiaEditable, useClaudiaCmsSection } from '../../integration/eze-cms/ClaudiaCms.jsx';
import { resolveCmsLink } from '../../integration/eze-cms/cmsLink.js';
import SectionHead from './SectionHead.jsx';
import BookingCTA from './BookingCTA.jsx';
import type from './type.module.css';
import styles from './Closing.module.css';

/**
 * 05 (cierre) · Reserva: el bloque navy con la curva dorada que se dibuja una vez (eco del hero), ahora a continuación
 * de los testimonios. Es el destino de «Agendar» en la navegación (#agendar).
 */
export default function Closing({ content: fallback }) {
  const root = useRef(null);
  const { content } = useClaudiaCmsSection('closing', closingFallback(fallback));
  const ctaLink = resolveCmsLink(content.ctaLink, { label: content.ctaLabel, href: BOOKING_URL });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root.current);
        const reserveTrigger = { trigger: root.current, start: 'top 75%', once: true };
        // La curva dorada culmina el recorrido: se traza con el scroll desde que asoma el cierre hasta el final.
        gsap.fromTo(q('[data-rv="curve"]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'bottom bottom', scrub: 0.6 } });
        gsap.fromTo(q('[data-rv="curve-echo"]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom bottom', scrub: 0.8 } });
        gsap.from(q('[data-rv="connector"]'), { scaleY: 0, transformOrigin: 'center top', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 35%', scrub: 0.5 } });
        gsap.from(q('[data-rv="connector-dot"]'), { opacity: 0, scale: 0.4, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 50%', end: 'top 35%', scrub: 0.5 } });
        gsap.from(q('[data-rv="fade"]'), {
          opacity: 0,
          y: 18,
          duration: 0.9,
          stagger: 0.12,
          delay: 0.25,
          ease: 'power3.out',
          scrollTrigger: reserveTrigger,
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id={CLOSING_ANCHOR} className={`${type.section} ${styles.reserve}`} aria-labelledby="reservar-title" data-tone="dark" data-rv="reserve" ref={root}>
      <svg className={styles.curve} viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <path data-rv="curve" pathLength="1" d="M-40 540 C 360 620, 760 450, 1020 280 S 1320 40, 1480 70" />
        <path className={styles.echo} data-rv="curve-echo" pathLength="1" d="M-40 600 C 420 670, 820 530, 1080 360 S 1340 150, 1480 160" />
      </svg>
      {/* Conector: hilo dorado vertical y un punto que separan los testimonios del cierre (pausa antes del CTA final). */}
      <span className={styles.connector} aria-hidden="true">
        <span className={styles.connectorLine} data-rv="connector" />
        <span className={styles.connectorDot} data-rv="connector-dot" />
      </span>
      <div className={`${type.container} ${styles.reserveInner}`}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} id="reservar-title" className={styles.reserveHead} cmsSection="closing" />
        <div className={styles.reserveBody}>
          <ClaudiaEditable sectionKey="closing" fieldPath="text"><p className={`${type.lead} ${styles.reserveText}`} data-rv="fade">{content.text}</p></ClaudiaEditable>
          <div className={styles.action} data-rv="fade">
            <ClaudiaEditable sectionKey="closing" fieldPath="ctaLink"><BookingCTA variant="gold" size="lg" label={ctaLink.label} href={ctaLink.href} /></ClaudiaEditable>
          </div>
        </div>
      </div>
    </section>
  );
}
