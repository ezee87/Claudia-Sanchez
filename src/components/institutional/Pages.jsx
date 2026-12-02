import { Navigate, useLocation, useParams } from 'react-router-dom';
import { content } from './content';
import { SectionBlock } from './Cms';
import Section from './Section';
import Seo from './Seo';
import { ArticleCards } from './articles';
import { redirectedArticleSlug } from '../../integration/eze-cms/articleSlugRedirects';

export function EditorialPage({route}){return <><Seo route={route} missing={route==='/404'}/>{Object.keys(content[route]).filter(key=>!['navbar','footer','seo'].includes(key)).map((key,i)=><Section key={key} route={route} section={key} hero={i===0}/>)}</>;}
export { default as ContactPage } from '../../pages/ContactoPage/ContactoPage';
export function ArticlesPage(){return <><Seo route="/articulos"/><div className="articles-page"><Section route="/articulos" section="intro" hero/><SectionBlock route="/articulos" section="listado"><section className="editorial-section articles-listing"><div className="site-container"><ArticleCards paged/></div></section></SectionBlock></div></>;}
// No verified booking signal or email-delivery confirmation exists in this repository.
// Do not enable confirmation based on a query param, navigation state, or direct visit.
export function ThanksPage(){return <><Seo route="/gracias"/><Section route="/gracias" section="neutral" hero/></>;}
export function NotFoundPage(){return <EditorialPage route="/404"/>;}
export function LegacyArticleRedirect(){const {slug}=useParams();const {search,hash}=useLocation();const target=slug?(redirectedArticleSlug(slug)||slug):'';return <Navigate replace to={`/articulos${target?'/'+encodeURIComponent(target):''}${search}${hash}`}/>;}
