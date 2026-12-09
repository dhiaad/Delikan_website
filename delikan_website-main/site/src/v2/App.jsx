import { Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initSmoothScroll, scrollToId, scrollToTopNow } from '../smoothScroll'
import { PAGES, SITE } from '../data'
import { useRoute } from '../router'
import Nav from './Nav'
import Footer from './Footer'
import Home from './Home'
import Cabinet from './CabinetPage'
import { Contact, Docteur, Implantologie, Legal, NotFound, Soins } from './pages'
import { useReveals } from './motion'
import CookieBanner from './CookieBanner'
import QuickContact from './QuickContact'
import { useConsent } from './consent'
import { startAnalytics, trackPage } from './analytics'

// Toutes les pages sont livrées ensemble (quelques Ko) : pas d'attente supplémentaire en changeant de page.
// Seule la dentition 3D (Three.js, plus lourde) est chargée à la demande, sur la page du cabinet.
const VIEWS = {
  accueil: Home,
  cabinet: Cabinet,
  soins: Soins,
  implantologie: Implantologie,
  docteur: Docteur,
  contact: Contact,
  'mentions-legales': Legal,
  confidentialite: Legal,
  cgu: Legal,
  404: NotFound,
}

const NOT_FOUND = {
  id: '404',
  label: 'Page introuvable',
  title: 'Page',
  em: 'introuvable.',
  lead: 'L’adresse demandée n’existe pas ou a changé.',
  seo: 'Cette page n’existe pas sur le site du cabinet dentaire du Dr Ibrahim Delikan.',
  sections: [],
  hidden: true,
}

// Balises de la page (titre, description, adresse canonique, partage sur les réseaux), mises à jour à chaque page.
function setMeta(page) {
  const title =
    page.id === 'accueil'
      ? 'Dr Ibrahim Delikan · Chirurgien-dentiste à Saint-Estève'
      : `${page.label} · Dr Ibrahim Delikan, chirurgien-dentiste à Saint-Estève`
  document.title = title
  const set = (sel, attr, value) => {
    let el = document.head.querySelector(sel)
    if (!el) {
      el = document.createElement(sel.startsWith('link') ? 'link' : 'meta')
      const [, k, v] = sel.match(/\[(\w+(?::\w+)?)="([^"]+)"\]/) || []
      if (k) el.setAttribute(k, v)
      document.head.appendChild(el)
    }
    el.setAttribute(attr, value)
  }
  set('meta[name="description"]', 'content', page.seo || '')
  set('meta[property="og:title"]', 'content', title)
  set('meta[property="og:description"]', 'content', page.seo || '')
  set('meta[name="robots"]', 'content', page.id === '404' ? 'noindex' : 'index, follow')
  if (SITE.url) {
    const url = SITE.url + (page.id === 'accueil' ? '/' : `/${page.id}`)
    set('link[rel="canonical"]', 'href', url)
    set('meta[property="og:url"]', 'content', url)
  }
}

// Les animations d'apparition s'installent une fois la page réellement affichée (après son chargement à la demande).
function Revealed({ children }) {
  const ref = useRef(null)
  useReveals(ref, [])
  return <div ref={ref}>{children}</div>
}

// Version 2 du site : écriture éditoriale (colonne étroite + grands titres), pierre claire et noir profond,
// scènes animées au défilement.
export default function App() {
  const route = useRoute()
  const page = route.page === '404' ? NOT_FOUND : PAGES.find((p) => p.id === route.page) || PAGES[0]
  const View = VIEWS[page.id] || Home
  const main = useRef(null)

  useEffect(() => initSmoothScroll(), [])

  useLayoutEffect(() => {
    setMeta(page)
    if (!route.section) scrollToTopNow()
  }, [page, route.section])

  useEffect(() => {
    // Recalcul des animations au défilement, sans jamais ramener l'ancienne position (voir scrollToTopNow).
    const refresh = () => {
      ScrollTrigger.clearScrollMemory()
      ScrollTrigger.refresh()
    }
    refresh()
    if (!route.section) scrollToTopNow()
    // Recalculs plus tard (polices, images) : on garde la position où le visiteur se trouve.
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    if (route.section) {
      const t = setTimeout(() => scrollToId(route.section), 150)
      return () => {
        clearTimeout(t)
        window.removeEventListener('load', refresh)
      }
    }
    return () => window.removeEventListener('load', refresh)
  }, [page.id, route.section])

  useReveals(main, []) // pied de page

  // Mesure d'audience : seulement après accord, puis une page vue à chaque changement de page.
  const consent = useConsent()
  useEffect(() => {
    if (consent?.analytics) startAnalytics()
  }, [consent])
  useEffect(() => {
    trackPage(window.location.pathname, document.title)
  }, [page.id, consent])

  return (
    <>
      <a
        className="skip2"
        href="#contenu"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('contenu')?.focus()
        }}
      >
        Aller au contenu
      </a>
      <Nav page={page} />
      <main key={page.id} id="contenu" tabIndex={-1}>
        <Suspense fallback={<div className="loading" />}>
          <Revealed>
            <View page={page} />
          </Revealed>
        </Suspense>
      </main>
      <div ref={main}>
        <Footer />
      </div>
      <QuickContact />
      <CookieBanner />
    </>
  )
}
