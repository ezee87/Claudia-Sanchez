import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, MQ, useGSAP } from '../../utils/gsap';
import {
  CREDENTIAL_TYPES, CREDENTIALS, credentialMeta, credentialsByCategory, featuredCredentials, institutionLabel,
} from '../../data/institutional/certifications';
import home from './HomePage.module.css';
import styles from './Credentials.module.css';

/*
 * «Formación y certificaciones»: continúa el relato de «Sobre mí» con las credenciales que lo respaldan.
 * Seis fichas tipográficas (las imágenes son respaldo: se abren solo a pedido) y un panel que se levanta como
 * el umbral del sitio, con el catálogo completo por áreas. Un único <dialog> muestra el catálogo o un certificado:
 * desde el catálogo, el certificado reemplaza la lista (con «volver») en lugar de abrir un segundo modal.
 */

const FEATURED = featuredCredentials();
const CATALOG = credentialsByCategory();
const NEW_TAB = <span className="sr-only"> (se abre en una pestaña nueva)</span>;
const pad = number => String(number).padStart(2, '0');
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const DocumentIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z" /><path d="M14 3.5V8h4M9.5 12h5M9.5 15.5h5" /></svg>;
const VerifyIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l7 2.6v5.2c0 4.3-2.9 7.9-7 9.2-4.1-1.3-7-4.9-7-9.2V6.1z" /><path d="M8.8 12.2l2.2 2.2 4.3-4.6" /></svg>;
const CloseIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>;
const BackIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>;

function VerifyLink({ entry, className }) {
  if (!entry.verifyUrl) return null;
  return <a className={className} href={entry.verifyUrl} target="_blank" rel="noopener noreferrer">
    <span className={styles.actionIcon}><VerifyIcon /></span>
    <span>Verificar credencial<span className="sr-only">: {entry.name}</span></span>
    <span aria-hidden="true">↗</span>{NEW_TAB}
  </a>;
}

/** Acciones de una ficha: solo las que existen (sin certificado no hay «Ver certificado»). */
function Actions({ entry, onOpen, buttonRef, className }) {
  if (!entry.image && !entry.verifyUrl) return null;
  return <div className={className}>
    {entry.image && <button ref={buttonRef} type="button" className={styles.action} onClick={onOpen} aria-haspopup="dialog">
      <span className={styles.actionIcon}><DocumentIcon /></span>
      <span>Ver certificado<span className="sr-only">: {entry.name}</span></span>
    </button>}
    <VerifyLink entry={entry} className={styles.action} />
  </div>;
}

function FeaturedEntry({ entry, onOpen }) {
  return <li className={styles.entry} data-cred-entry>
    <span className={styles.entryIndex} aria-hidden="true" data-cred-index>{pad(entry.order)}</span>
    <span className={styles.entryRule} aria-hidden="true"><span data-cred-fill /></span>
    <div className={styles.entryBody} data-cred-body>
      <p className={styles.entryArea}>{entry.area}</p>
      <h3 className={styles.entryName}>{entry.name}</h3>
      <p className={styles.entryMeta}>{credentialMeta(entry, { withYear: false })}</p>
      {entry.description && <p className={styles.entryNote}>{entry.description}</p>}
      <Actions entry={entry} onOpen={event => onOpen(entry, event.currentTarget)} className={styles.entryActions} />
    </div>
    {entry.year && <p className={styles.entryYear} data-cred-index><span className="sr-only">Año: </span>{entry.year}</p>}
  </li>;
}

/* ── Panel: catálogo completo y vista de un certificado ─────────────── */

function CatalogView({ titleId, scrollerRef, onOpenDocument, documentButtons }) {
  const [active, setActive] = useState(CATALOG[0]?.id);
  const sections = useRef({});
  const chips = useRef({});

  // Área que se está leyendo: la última cuyo inicio ya pasó el borde superior de la lista (o la última, al final).
  useEffect(() => {
    const root = scrollerRef.current;
    if (!root) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 2;
      const current = atEnd ? CATALOG[CATALOG.length - 1] : [...CATALOG].reverse().find(category => (sections.current[category.id]?.offsetTop ?? 0) - root.scrollTop <= 48);
      setActive(current?.id ?? CATALOG[0]?.id);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    root.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { root.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, [scrollerRef]);

  // En celulares las áreas se deslizan: el chip activo se mantiene a la vista.
  useEffect(() => {
    const chip = chips.current[active];
    const list = chip?.closest('ul');
    if (!chip || !list || list.scrollWidth <= list.clientWidth) return;
    const left = chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, left), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [active]);

  const goTo = id => {
    const section = sections.current[id];
    const root = scrollerRef.current;
    if (!section || !root) return;
    root.scrollTo({ top: section.offsetTop - 4, behavior: reducedMotion() ? 'auto' : 'smooth' });
    section.querySelector('h3')?.focus({ preventScroll: true });
    setActive(id);
  };

  return <>
    <header className={styles.sheetHead}>
      <p className={styles.sheetKicker}>Trayectoria completa</p>
      <h2 id={titleId} className={styles.sheetTitle}>Formación y <em className={home.titleAccent}>certificaciones</em></h2>
      <nav className={styles.sheetNav} aria-label="Áreas de formación">
        <ul>{CATALOG.map(category => <li key={category.id}>
          <button ref={node => { chips.current[category.id] = node; }} type="button" className={styles.navChip} aria-current={active === category.id ? 'true' : undefined} onClick={() => goTo(category.id)}>
            {category.short}<span className={styles.navCount}><span className="sr-only">, </span>{category.items.length}<span className="sr-only"> entradas</span></span>
          </button>
        </li>)}</ul>
      </nav>
    </header>
    <div ref={scrollerRef} className={styles.sheetScroller}>
      {CATALOG.map(category => <section key={category.id} ref={node => { sections.current[category.id] = node; }} className={styles.group} data-category={category.id} aria-labelledby={`cred-cat-${category.id}`}>
        <h3 id={`cred-cat-${category.id}`} className={styles.groupTitle} tabIndex={-1}>{category.title}<span className={styles.groupCount} aria-hidden="true">{pad(category.items.length)}</span></h3>
        <ul className={styles.groupList}>{category.items.map(entry => <li key={entry.id} className={styles.item}>
          <div className={styles.itemMain}>
            <h4 className={styles.itemName}>{entry.name}</h4>
            {(entry.institution || entry.country) && <p className={styles.itemMeta}>{credentialMeta(entry, { withYear: false })}</p>}
            {entry.description && <p className={styles.itemNote}>{entry.description}</p>}
          </div>
          {entry.year && <p className={styles.itemYear}><span className="sr-only">Año: </span>{entry.year}</p>}
          <div className={styles.itemFoot}>
            <span className={styles.itemType}>{CREDENTIAL_TYPES[entry.type]}</span>
            {entry.featured && <span className={styles.itemFeatured}>Destacada</span>}
            <Actions entry={entry} onOpen={() => onOpenDocument(entry)} buttonRef={node => { documentButtons.current[entry.id] = node; }} className={styles.itemActions} />
          </div>
        </li>)}</ul>
      </section>)}
    </div>
  </>;
}

function DocumentView({ entry, titleId, kicker, onBack }) {
  const { image } = entry;
  return <div className={styles.docView}>
    <header className={styles.docHead}>
      {onBack && <button type="button" className={styles.backButton} onClick={onBack}><BackIcon /><span>Todas las certificaciones</span></button>}
      {kicker && <p className={styles.sheetKicker}>{kicker}</p>}
      <h2 id={titleId} className={styles.docTitle}>{entry.name}</h2>
      <p className={styles.docMeta}>{credentialMeta(entry)}</p>
    </header>
    <figure className={styles.docFigure} style={{ '--doc-ratio': image.width / image.height }}>
      <img src={image.src} width={image.width} height={image.height} alt={`Certificado: ${entry.name}${entry.institution ? `, ${institutionLabel(entry)}` : ''}`} decoding="async" />
    </figure>
    <div className={styles.docActions}>
      <VerifyLink entry={entry} className={styles.action} />
      <a className={styles.action} href={image.src} target="_blank" rel="noopener noreferrer">
        <span className={styles.actionIcon}><DocumentIcon /></span><span>Abrir en tamaño completo</span><span aria-hidden="true">↗</span>{NEW_TAB}
      </a>
    </div>
  </div>;
}

/**
 * Panel único (dialog nativo: foco dentro, fondo inerte, Escape). Estados: catálogo o documento; si el documento se
 * abrió desde el catálogo, Escape y «volver» regresan a la lista en el mismo punto.
 */
function CredentialsPanel({ view, onClose, onBack, onOpenDocument }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const scroller = useRef(null);
  const savedScroll = useRef(0);
  const documentButtons = useRef({});
  const returnTo = useRef(null);
  const [state, setState] = useState('closed');
  const open = Boolean(view);
  const titleId = view?.mode === 'document' ? 'cred-doc-title' : 'cred-catalog-title';

  // Apertura y cierre suaves; el fondo de la página no se desplaza mientras el panel está abierto.
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || !open || element.open) return undefined;
    const { body, documentElement } = document;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    element.showModal();
    closeButton.current?.focus();
    setState('opening');
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setState('open')));
    return () => {
      cancelAnimationFrame(frame);
      body.style.overflow = previous.overflow;
      body.style.paddingRight = previous.paddingRight;
    };
  }, [open]);

  const finishClose = useCallback(() => {
    const element = dialog.current;
    if (element?.open) element.close();
    setState('closed');
    onClose();
  }, [onClose]);

  const requestClose = useCallback(() => {
    if (reducedMotion()) { finishClose(); return; }
    setState('closing');
    window.setTimeout(finishClose, 380);
  }, [finishClose]);

  // Del catálogo al documento y de vuelta: se conserva el punto de la lista y el foco vuelve al botón de origen.
  const openFromCatalog = entry => {
    savedScroll.current = scroller.current?.scrollTop || 0;
    returnTo.current = entry.id;
    onOpenDocument(entry);
  };
  useLayoutEffect(() => {
    if (!view) return;
    if (view.mode === 'catalog' && returnTo.current) {
      if (scroller.current) scroller.current.scrollTop = savedScroll.current;
      documentButtons.current[returnTo.current]?.focus({ preventScroll: true });
      returnTo.current = null;
    } else if (view.mode === 'document' && view.fromCatalog) {
      dialog.current?.querySelector(`.${styles.backButton}`)?.focus();
    }
  }, [view]);

  const onCancel = event => {
    event.preventDefault();
    if (view?.mode === 'document' && view.fromCatalog) onBack();
    else requestClose();
  };

  // Un clic en el fondo (fuera de la hoja) cierra el panel.
  const pressedBackdrop = useRef(false);
  const onPointerDown = event => { pressedBackdrop.current = event.target === dialog.current; };
  const onClick = event => { if (pressedBackdrop.current && event.target === dialog.current) requestClose(); pressedBackdrop.current = false; };

  return <dialog ref={dialog} className={styles.dialog} data-state={state} data-mode={view?.mode} aria-labelledby={titleId} onCancel={onCancel} onPointerDown={onPointerDown} onClick={onClick}>
    {open && <div className={styles.sheet}>
      <button ref={closeButton} type="button" className={styles.closeButton} onClick={requestClose} aria-label="Cerrar"><CloseIcon /></button>
      {view.mode === 'catalog'
        ? <CatalogView titleId={titleId} scrollerRef={scroller} onOpenDocument={openFromCatalog} documentButtons={documentButtons} />
        : <div className={styles.sheetScroller}><DocumentView entry={view.entry} titleId={titleId} kicker={view.kicker} onBack={view.fromCatalog ? onBack : undefined} /></div>}
    </div>}
  </dialog>;
}

export default function Credentials() {
  const root = useRef(null);
  const trigger = useRef(null);
  const [view, setView] = useState(null);
  const total = CREDENTIALS.length;

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      // Cada ficha se asienta al llegar: el filete se dibuja desde el número y el texto sube apenas.
      gsap.utils.toArray('[data-cred-entry]', root.current).forEach(entry => {
        gsap.timeline({ scrollTrigger: { trigger: entry, start: 'top 88%', once: true }, defaults: { ease: 'power3.out' } })
          .from(entry.querySelector('[data-cred-fill]'), { scaleX: 0, transformOrigin: 'left center', duration: 1.2, ease: 'power2.inOut' }, 0)
          .from(entry.querySelectorAll('[data-cred-index]'), { opacity: 0, duration: .7 }, .1)
          .from(entry.querySelector('[data-cred-body]'), { opacity: 0, y: 18, duration: .85 }, .2);
      });
      const more = root.current.querySelector('[data-cred-more]');
      if (more) gsap.from(more, { opacity: 0, y: 16, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: more, start: 'top 92%', once: true } });
    });
    return () => mm.revert();
  }, { scope: root });

  const openDocument = (entry, from) => { trigger.current = from; setView({ mode: 'document', entry, kicker: entry.area }); };
  const openCatalog = event => { trigger.current = event.currentTarget; setView({ mode: 'catalog' }); };
  const closePanel = useCallback(() => {
    setView(null);
    // Al cerrar, el foco vuelve al botón que abrió el panel.
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }, []);
  const openFromCatalog = entry => {
    const category = CATALOG.find(item => item.id === entry.category);
    setView({ mode: 'document', entry, kicker: category?.title, fromCatalog: true });
  };

  return <section id="formacion" ref={root} className={`${home.section} ${styles.credentials}`} aria-labelledby="credentials-title">
    <div className={home.container}>
      <header className={`${home.sectionTitle} ${home.chapter} ${styles.head}`} data-chapter>
        <span className={home.thread} aria-hidden="true" data-thread />
        <p className={home.kicker} data-chapter-kicker>Acreditaciones destacadas</p>
        <h2 id="credentials-title" className={`${home.chapterTitle} ${styles.title}`}><span className={home.titleMask}><span data-chapter-title>Formación y <em className={home.titleAccent}>certificaciones</em></span></span></h2>
      </header>
      <ol className={styles.entries}>{FEATURED.map(entry => <FeaturedEntry key={entry.id} entry={entry} onOpen={openDocument} />)}</ol>
      <div className={styles.more} data-cred-more>
        <p className={styles.moreNote}><strong>{total}</strong> acreditaciones y formaciones, organizadas en {CATALOG.length} áreas.</p>
        <button type="button" className="editorial-button" onClick={openCatalog} aria-haspopup="dialog">Ver todas las certificaciones</button>
      </div>
    </div>
    <CredentialsPanel view={view} onClose={closePanel} onBack={() => setView({ mode: 'catalog' })} onOpenDocument={openFromCatalog} />
  </section>;
}
