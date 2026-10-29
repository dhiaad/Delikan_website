import { useEffect, useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initSmoothScroll, scrollToId, scrollToTopNow } from '../smoothScroll'
import { PAGES } from '../data'
import { useRoute } from '../router'
import Nav from './Nav'
import Footer from './Footer'
import Home from './Home'
import { Cabinet, Contact, Docteur, Implantologie, Legal, Soins } from './pages'
import { useReveals } from './motion'

const VIEWS = {
  accueil: Home,
  cabinet: Cabinet,
  soins: Soins,
  implantologie: Implantologie,
  docteur: Docteur,
  contact: Contact,
  'mentions-legales': Legal,
  confidentialite: Legal,
}

// Version 2 du site : écriture éditoriale (colonne étroite + grands titres), pierre claire et noir profond,
// scènes animées au défilement.
export default function App() {
  const route = useRoute()
  const page = PAGES.find((p) => p.id === route.page) || PAGES[0]
  const View = VIEWS[page.id] || Home
  const main = useRef(null)

  useEffect(() => initSmoothScroll(), [])

  useLayoutEffect(() => {
    document.title =
      page.id === 'accueil'
        ? 'Dr Ibrahim Delikan · Chirurgien-dentiste à Saint-Estève'
        : `${page.label} · Dr Ibrahim Delikan, chirurgien-dentiste à Saint-Estève`
    if (!route.section) scrollToTopNow()
  }, [page.id, page.label, route.section])

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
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

  useReveals(main, [page.id])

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
      <div ref={main}>
        <main key={page.id} id="contenu" tabIndex={-1}>
          <View page={page} />
        </main>
        <Footer />
      </div>
    </>
  )
}
