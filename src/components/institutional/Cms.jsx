import { CmsEditable } from '../../integration/eze-cms/CmsEditable';
import { CmsEditableCollection } from '../../integration/eze-cms/CmsEditableCollection';
import { CmsEditableGlobal } from '../../integration/eze-cms/CmsEditableGlobal';
import { CmsSection } from '../../integration/eze-cms/CmsSection';
import { useCmsGlobal } from '../../integration/eze-cms/useCmsGlobal';
import { useCmsSection } from '../../integration/eze-cms/useCmsSection';
import { useCmsSectionHidden } from '../../integration/eze-cms/cmsVisibility';
import { cmsRuntimeConfig, readCmsGlobal, readCmsSection } from '../../integration/eze-cms/cmsRuntime';
import { contactCtaHref } from '../../utils/safeUrl';
import { approvedSection, content, newsletterDestination, safeHref } from './content';
export function useSection(route, section) {
  const state = useCmsSection({config:cmsRuntimeConfig,pageRoute:route,sectionKey:section,fallback:content[route][section],readSection:readCmsSection});
  return { ...state, content: approvedSection(route, section, state.content) };
}
// Si una sección está oculta en Eze CMS (para componer bloques que dependen de otra sección).
export function useSectionHidden(route, section) {
  return useCmsSectionHidden(cmsRuntimeConfig.siteSlug, route, section);
}
// Bloque que se desmonta si la sección está oculta en Eze CMS.
export function SectionBlock({route, section, children}) {
  return <CmsSection config={cmsRuntimeConfig} pageRoute={route} sectionKey={section}>{children}</CmsSection>;
}
export function useGlobal(groupKey, fallback) {
  return useCmsGlobal({config:cmsRuntimeConfig,groupKey,fallback,readGlobal:readCmsGlobal});
}
export function Field({route, section, path, children}) {
  return <CmsEditable config={cmsRuntimeConfig} pageRoute={route} sectionKey={section} fieldPath={path}>{children}</CmsEditable>;
}
export function Collection({route, section, path, itemId, children}) {
  return <CmsEditableCollection config={cmsRuntimeConfig} pageRoute={route} sectionKey={section} collectionPath={path} itemId={itemId}>{children}</CmsEditableCollection>;
}
export function GlobalField({groupKey, path, children}) {
  return <CmsEditableGlobal config={cmsRuntimeConfig} groupKey={groupKey} fieldPath={path}>{children}</CmsEditableGlobal>;
}
export function CmsLink({route,section,path,value,className}) {
  const fallback=content[route][section][path];
  const type = { '/empresas': 'empresa', '/comunidad-y-experiencias': 'comunidad' }[route];
  const newsletter = route === '/articulos' && section === 'intro' && path === 'cta';
  const destination = safeHref(value?.href, fallback?.href || '/contacto');
  const href = newsletter ? newsletterDestination(destination) : destination;
  return <Field route={route} section={section} path={path}><a className={className} href={type ? contactCtaHref(href, type) : href} {...(newsletter ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{value?.label || fallback?.label}{newsletter && <span className="sr-only"> (se abre en una pestaña nueva)</span>}</a></Field>;
}
export function CmsGlobalLink({groupKey,path,value,fallback,className,current=false}) {
  return <GlobalField groupKey={groupKey} path={path}><a className={className} href={safeHref(value?.href, fallback?.href || '/contacto')} aria-current={current ? 'page' : undefined}>{value?.label || fallback?.label}</a></GlobalField>;
}
