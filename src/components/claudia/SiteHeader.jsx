import { useEffect, useMemo, useRef, useState } from 'react';
import { useMediaQuery } from '../../utils/useMediaQuery.js';
import { ClaudiaEditable, useClaudiaCmsSection, useClaudiaHiddenSections } from '../../integration/eze-cms/ClaudiaCms.jsx';
import { resolveCmsLink } from '../../integration/eze-cms/cmsLink.js';
import { BOOKING_URL } from '../../data/claudia/booking.js';
import { CLOSING_ANCHOR, headerCtaLink, navLinkFallback, navSectionKeys, siteHeaderFallback } from '../../data/claudia/landingCms.js';
import BookingCTA from './BookingCTA.jsx';
import { scrollToTop } from '../ui/BackToTop.jsx';
import styles from './SiteHeader.module.css';

/**
 * Header: marca + anclas + botón «Agendar», que lleva al CTA final (#agendar).
 * Menú mobile accesible (aria-expanded, Escape, foco).
 */
export default function SiteHeader({ brand, nav }) {
  const { content } = useClaudiaCmsSection('site-header', siteHeaderFallback(brand));
  const hiddenSections = useClaudiaHiddenSections();
  const brandLink = resolveCmsLink(content.brandLink, { label: brand, href: '#inicio' });
  const cmsCtaLink = resolveCmsLink(content.ctaLink, headerCtaLink);
  // Si el cierre está oculto en Eze CMS, el ancla no existe: el botón agenda directamente en Calendly.
  const ctaLink = cmsCtaLink.href === `#${CLOSING_ANCHOR}` && hiddenSections.has('closing') ? { ...cmsCtaLink, href: BOOKING_URL } : cmsCtaLink;
  // `index` conserva el campo navLinkN del CMS aunque se omitan los enlaces a secciones ocultas.
  const navLinks = useMemo(() => nav.map((item, index) => ({
    id: item.id,
    index,
    ...resolveCmsLink(content[`navLink${index}`], navLinkFallback(item)),
  })).filter((link) => !hiddenSections.has(navSectionKeys[link.id])), [content, nav, hiddenSections]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef(null);
  const pendingHash = useRef('');
  const pendingTop = useRef(false);
  const menu = useRef(null);
  // Mismo corte que el menú institucional (cápsula completa desde 801 px).
  const isDesktop = useMediaQuery('(min-width: 801px)');

  useEffect(() => {
    if (isDesktop) setOpen(false);
  }, [isDesktop]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Bloquea el scroll de la página con el menú abierto; al cerrar lo restaura y, si se eligió
  // una sección (o volver arriba), navega recién entonces (con el scroll ya liberado).
  // Solo se bloquea <html>: si también se bloquea <body>, este pasa a ser el contenedor del
  // header sticky y el header (con la X) salta fuera de pantalla cuando la página está scrolleada.
  useEffect(() => {
    if (!open) return undefined;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
      if (pendingTop.current) {
        pendingTop.current = false;
        scrollToTop();
        return;
      }
      const hash = pendingHash.current;
      pendingHash.current = '';
      const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      target.scrollIntoView({ block: 'start' });
      window.history.pushState(null, '', hash);
    };
  }, [open]);

  useEffect(() => {
    const targets = navLinks.map(({ id }) => document.getElementById(id)).filter(Boolean);
    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
        const current = targets.find((target) => visible.get(target.id));
        setActive(current ? current.id : '');
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [navLinks]);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const close = () => setOpen(false);
  const onTrapKey = (event) => {
    if (event.key !== 'Tab' || !open) return;
    const focusable = [toggle.current, ...(menu.current?.querySelectorAll('a') || [])].filter(Boolean);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };
  const navigate = (event, href) => {
    if (open && href?.startsWith('#') && href.length > 1) {
      event.preventDefault();
      pendingHash.current = href;
    }
    close();
  };
  const goTop = (event) => {
    event.preventDefault();
    pendingTop.current = true;
    close();
  };

  return (
    // Misma cápsula flotante que el resto del sitio (estilos institucionales), con las anclas de esta landing.
    // El envoltorio sticky aísla los estilos `.institutional` para que no alcancen la tipografía de la landing.
    <div className={`institutional ${styles.shell}`} onKeyDown={onTrapKey}>
      <span data-header-on-dark hidden />
      {open && <div className="mobile-nav-backdrop" aria-hidden="true" onClick={() => { setOpen(false); toggle.current?.focus(); }} />}
      <header className={`institutional-header${open ? ' menu-open' : ''}`} data-scrolled={scrolled ? '' : undefined}>
        <div className="site-container header-row">
          <ClaudiaEditable sectionKey="site-header" fieldPath="brandLink"><a className="institutional-brand" href={brandLink.href} onClick={(event) => navigate(event, brandLink.href)} aria-label={`${brandLink.label}, ir al inicio`}>{brandLink.label}</a></ClaudiaEditable>
          <button
            ref={toggle}
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="menu-landing"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpen((value) => !value)}
          >
            <span>{open ? 'Cerrar' : 'Menú'}</span>
          </button>
          <nav ref={menu} id="menu-landing" className={open ? 'is-open' : ''} aria-label="Principal">
            {!isDesktop && <ClaudiaEditable sectionKey="site-header" fieldPath="menuHomeLabel"><a href="#inicio" onClick={goTop}>{content.menuHomeLabel}</a></ClaudiaEditable>}
            {navLinks.map(({ index, ...link }) => (
              <ClaudiaEditable key={link.id} sectionKey="site-header" fieldPath={`navLink${index}`}>
                <a href={link.href} onClick={(event) => navigate(event, link.href)} aria-current={active === link.id ? 'page' : undefined}>{link.label}</a>
              </ClaudiaEditable>
            ))}
            {!isDesktop && <div className={styles.menuCta}><ClaudiaEditable sectionKey="site-header" fieldPath="ctaLink"><BookingCTA variant="gold" label={ctaLink.label} href={ctaLink.href} className={styles.panelCta} onClick={(event) => navigate(event, ctaLink.href)} /></ClaudiaEditable></div>}
          </nav>
          {isDesktop && <ClaudiaEditable sectionKey="site-header" fieldPath="ctaLink"><BookingCTA variant="gold" label={ctaLink.label} href={ctaLink.href} className={styles.pillCta} /></ClaudiaEditable>}
        </div>
      </header>
    </div>
  );
}
