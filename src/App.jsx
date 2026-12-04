import { Route, Routes } from 'react-router-dom';
import DisenaTuFuturoPage from './pages/DisenaTuFuturoPage/DisenaTuFuturoPage';
import { Navigate } from 'react-router-dom';
import Layout from './components/institutional/Layout';
import { EditorialPage, ContactPage, ArticlesPage, ThanksPage, NotFoundPage, LegacyArticleRedirect } from './components/institutional/Pages';
import { ArticleDetail } from './components/institutional/articles';
import { redirectedArticleSlug } from './integration/eze-cms/articleSlugRedirects';
import { useLocation, useParams } from 'react-router-dom';
import HomePage from './pages/HomePage/HomePage';
import EjecutivosPage from './pages/EjecutivosPage/EjecutivosPage';
import EmpresasPage from './pages/EmpresasPage/EmpresasPage';
import ComunidadPage from './pages/ComunidadPage/ComunidadPage';
function ArticleRoute(){const {slug}=useParams();const {search,hash}=useLocation();const target=redirectedArticleSlug(slug);return target?<Navigate replace to={`/articulos/${encodeURIComponent(target)}${search}${hash}`}/>:<ArticleDetail/>;}
// /personas pasó a /ejecutivos: en producción responde la 301 de vercel.json; esto cubre el desarrollo y la navegación interna.
function LegacyPeopleRoute(){const {search,hash}=useLocation();return <Navigate replace to={`/ejecutivos${search}${hash}`}/>;}
export default function App(){return <Routes>
  <Route path="/disena-tu-futuro" element={<Navigate replace to="/diseno-de-carrera"/>}/>
  <Route path="/diseno-de-carrera" element={<DisenaTuFuturoPage/>}/>
  <Route path="/newsletter" element={<LegacyArticleRedirect/>}/>
  <Route path="/newsletter/:slug" element={<LegacyArticleRedirect/>}/>
  <Route path="*" element={<Layout><Routes>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/ejecutivos" element={<EjecutivosPage/>}/>
    <Route path="/personas" element={<LegacyPeopleRoute/>}/>
    <Route path="/empresas" element={<EmpresasPage/>}/>
    <Route path="/comunidad" element={<Navigate replace to="/comunidad-y-experiencias"/>}/>
    <Route path="/comunidad-y-experiencias" element={<ComunidadPage/>}/>
    <Route path="/contacto" element={<ContactPage/>}/>
    <Route path="/articulos" element={<ArticlesPage/>}/>
    <Route path="/articulos/:slug" element={<ArticleRoute/>}/>
    <Route path="/gracias" element={<ThanksPage/>}/>
    <Route path="*" element={<NotFoundPage/>}/>
  </Routes></Layout>}/>
</Routes>;}
