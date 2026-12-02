import { GlobalField, useGlobal } from './Cms';
import { content, newsletterDestination, safeHref } from './content';
import BackToTop from '../ui/BackToTop';
import '../claudia/claudia.css';
import './institutional.css';

// Canales del pie, en este orden y como íconos; el nombre de cada uno (editable en Eze CMS) es su nombre accesible.
const CONNECT_KEYS = ['linkedin', 'newsletter', 'calendly', 'whatsapp', 'email'];
const isExternal = href => /^https?:\/\//i.test(href);
const glyph = children => <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{children}</svg>;
const SOCIAL_ICONS = {
  linkedin: glyph(<path d="M5.1 3.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM3.7 8h2.8v12H3.7V8Zm5 0h2.7v1.6c.5-1 1.6-1.9 3.5-1.9 3 0 4.1 1.8 4.1 4.7V20h-2.9v-6.3c0-1.5 0-3.4-2.1-3.4-2.1 0-2.4 1.6-2.4 3.3V20H8.7V8Z" />),
  // Marca de Substack (dos barras y un marcador); si el newsletter se muda a otra plataforma, un ícono genérico.
  substack: glyph(<path d="M5 4h14v2.2H5V4Zm0 4.1h14v2.2H5V8.1Zm0 4.1h14V20l-7-3.9L5 20v-7.8Z" />),
  newsletter: glyph(<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />),
  calendly: glyph(<><path fillRule="evenodd" d="M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-.2 5v7.6c0 .3.3.6.6.6h11.2c.3 0 .6-.3.6-.6V10H5.8Z" /><path d="M7.6 3h1.8v3.8H7.6V3Zm7 0h1.8v3.8h-1.8V3ZM8 12h3.2v3.2H8V12Z" /></>),
  whatsapp: glyph(<path transform="translate(2.6 2.6) scale(.783)" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />),
  email: glyph(<path transform="translate(1.8 1.8) scale(.85)" d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />),
};
const socialIcon = (key, href) => key === 'newsletter' && /substack\.com/i.test(href) ? SOCIAL_ICONS.substack : SOCIAL_ICONS[key];

/** Pie global del sitio: lo comparten las páginas institucionales y la landing Diseño de Carrera. */
export default function InstitutionalFooter() {
  const footerFallback=content['/'].footer;
  const {content:footer}=useGlobal('institutional-footer',footerFallback);
  const currentYear=new Date().getFullYear();
  const connectLink=key=>{
    const fallback=footerFallback[key];
    const value=footer[key];
    if(!fallback)return null;
    const destination=safeHref(value?.href, fallback.href);
    const href=key==='newsletter' ? newsletterDestination(destination) : destination;
    const label=key==='newsletter' ? fallback.label : value?.label || fallback.label;
    const external=isExternal(href);
    // El nombre del canal es el nombre accesible del ícono y aparece como etiqueta al pasar el cursor o enfocarlo.
    return <li key={key}><GlobalField groupKey="institutional-footer" path={key}><a className="footer-social-link" href={href} aria-label={external?`${label} (se abre en una pestaña nueva)`:label} data-label={label} {...(external?{target:'_blank',rel:'noopener noreferrer'}:{})}>{socialIcon(key, href)}</a></GlobalField></li>;
  };
  return (
    <footer className="institutional-footer" data-tone="dark">
      <div className="footer-arcs" aria-hidden="true" />
      <div className="site-container footer-shell">
        <div className="footer-main">
          <div className="footer-identity">
            <GlobalField groupKey="institutional-footer" path="brand"><p className="footer-brand">{footer.brand}</p></GlobalField>
            <GlobalField groupKey="institutional-footer" path="line"><p className="footer-description">{footer.line === 'Coaching ejecutivo, desarrollo de liderazgo y estrategia de carrera.' ? footerFallback.line : footer.line}</p></GlobalField>
          </div>
          <div className="footer-connect">
            <GlobalField groupKey="institutional-footer" path="connectHeading"><p id="footer-connect-heading" className="sr-only">{footer.connectHeading || footerFallback.connectHeading}</p></GlobalField>
            <ul className="footer-socials" aria-labelledby="footer-connect-heading">{CONNECT_KEYS.map(connectLink)}</ul>
          </div>
        </div>
        <div className="footer-bottom"><GlobalField groupKey="institutional-footer" path="rightsText"><p>© {currentYear} {footer.brand}. {footer.rightsText}</p></GlobalField>
          <BackToTop className="footer-top"/>
        </div>
      </div>
    </footer>
  );
}
