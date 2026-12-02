import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CmsGlobalLink, GlobalField, useGlobal } from './Cms';
import { content, safeHref } from './content';
import InstitutionalFooter from './InstitutionalFooter';
import '../claudia/claudia.css';
import './institutional.css';

// Menú principal: enlaces del global de navegación.
// «about» y «servicesLabel» siguen en el global publicado, pero no se muestran en esta fase.
const NAV_KEYS = ['home', 'people', 'business', 'community', 'articles', 'contact'];
export default function Layout({children}) {
  const navbarFallback=content['/'].navbar;
  const {content:nav}=useGlobal('institutional-navbar',navbarFallback);
  const [open,setOpen]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const toggle=useRef(null), menu=useRef(null);
  const {pathname,hash}=useLocation();
  useEffect(()=>{setOpen(false);if(hash) requestAnimationFrame(()=>document.getElementById(hash.slice(1))?.scrollIntoView());else window.scrollTo(0,0);},[pathname,hash]);
  useEffect(()=>{
    if(!open)return undefined;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    requestAnimationFrame(()=>menu.current?.querySelector('a')?.focus());
    return()=>{document.body.style.overflow=previousOverflow;};
  },[open]);
  // Encabezado compacto al dejar el inicio de la página.
  useEffect(()=>{const update=()=>setScrolled(window.scrollY>24);update();window.addEventListener('scroll',update,{passive:true});return()=>window.removeEventListener('scroll',update);},[]);
  function link(key, cls) {
    const value = nav[key];
    // Página actual en el menú principal (Artículos también en el detalle de un artículo).
    const target = safeHref(value?.href, navbarFallback[key]?.href || '/').split(/[?#]/)[0];
    const current = key !== 'brand' && (target === '/' ? pathname === '/' : pathname === target || pathname.startsWith(target + '/'));
    return <CmsGlobalLink key={key} groupKey="institutional-navbar" path={key} value={value} fallback={navbarFallback[key]} className={cls} current={current}/>;
  }
  function closeMenu({restoreFocus=false}={}){setOpen(false);if(restoreFocus)requestAnimationFrame(()=>toggle.current?.focus());}
  function closeMenus(e){
    if(e.key==='Escape'&&open)closeMenu({restoreFocus:true});
    if(e.key==='Tab'&&open){const focusable=[toggle.current,...(menu.current?.querySelectorAll('a')||[])].filter(Boolean);const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
  }
  return <div className={`claudia-root institutional${pathname==='/'?' is-home':''}`} onKeyDown={closeMenus}>
    <GlobalField groupKey="institutional-navbar" path="skipLabel"><a className="skip-link" href="#contenido">{nav.skipLabel}</a></GlobalField>
    {open&&<div className="mobile-nav-backdrop" aria-hidden="true" onClick={()=>closeMenu({restoreFocus:true})}/>}
    <header className={`institutional-header${open?' menu-open':''}`} data-scrolled={scrolled||undefined}><div className="site-container header-row">
      {link('brand','institutional-brand')}
      <button ref={toggle} className="nav-toggle" aria-label={open?nav.closeLabel:nav.openLabel} aria-expanded={open} aria-controls="institutional-nav" onClick={()=>open?closeMenu():setOpen(true)}><span>{open?nav.closeLabel:nav.openLabel}</span></button>
      <nav ref={menu} id="institutional-nav" className={open?'is-open':''} aria-label="Principal" onClick={e=>{if(e.target.closest('a'))closeMenu();}}>
        {NAV_KEYS.map(key=>link(key))}
      </nav>
    </div></header>
    <main id="contenido" tabIndex={-1}>{children}</main>
    <InstitutionalFooter/>
  </div>;
}
