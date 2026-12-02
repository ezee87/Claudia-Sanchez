import { Fragment } from 'react';
import { splitPhrases } from './text';
import styles from './EjecutivosPage.module.css';

/*
 * Piezas tipográficas del sistema editorial de Ejecutivos, compartidas con Empresas.
 * Usan las clases de EjecutivosPage.module.css, así que las dos páginas comparten exactamente el mismo lenguaje.
 */

export const NEW_TAB = <span className="sr-only"> (se abre en una pestaña nueva)</span>;
export const pad = n => String(n).padStart(2, '0');
export const isExternal = href => /^https?:\/\//i.test(href);
/** Una frase por línea en los títulos de dos tiempos. */
export const sentences = (text = '') => String(text).split(/(?<=\.)\s+/);

/** Palabras con máscara para la entrada tipográfica; el texto queda intacto para lectores de pantalla y buscadores. */
export function Words({ text = '', thread = false, accentClass = '' }) {
  const words = String(text).split(/\s+/).filter(Boolean);
  return words.map((word, index) => {
    const node = <span className={styles.word}><span className={styles.wordInner} data-word>{word}</span></span>;
    const last = thread && index === words.length - 1;
    return <Fragment key={index}>{index > 0 && ' '}{last ? <span className={`${styles.threadAnchor} ${accentClass}`.trim()}>{node}<span className={styles.thread} aria-hidden="true" data-hero-thread /></span> : node}</Fragment>;
  });
}

/** Texto que se «enciende» palabra por palabra al leerlo; las frases clave se destacan. */
export function Lit({ text = '', phrases = [], className = '' }) {
  let index = 0;
  return splitPhrases(text, phrases).map((part, p) => {
    const words = part.text.split(/(\s+)/);
    const nodes = words.map((token, t) => /^\s+$/.test(token) || !token ? token : <span key={t} className={styles.litWord} style={{ '--i': index++ }} data-lit-word>{token}</span>);
    return part.mark ? <em key={p} className={`${styles.litMark} ${className}`} data-lit-mark>{nodes}</em> : <Fragment key={p}>{nodes}</Fragment>;
  });
}

export function Arrow({ className = '' }) {
  return <svg className={`${styles.arrow} ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>;
}

/** Botón principal del sitio (.editorial-button); los destinos externos (Calendly) se abren en otra pestaña. */
export function Button({ href, className = '', children, ...rest }) {
  const external = isExternal(href);
  return <a className={`editorial-button ${className}`} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>{children}{external && NEW_TAB}</a>;
}
