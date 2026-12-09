import { useEffect, useState } from 'react'
import { PAGES, pageOf } from './data'
import { scrollToId } from './smoothScroll'

// Routage par vraies adresses (/cabinet, /contact#faq) : chaque page a son URL propre, indexable par les moteurs
// de recherche et listée dans le sitemap. L'hébergeur renvoie toutes les adresses vers index.html (voir
// public/_redirects et public/.htaccess). Les anciennes adresses à ancre (#/contact/faq) sont converties.
const known = (id) => PAGES.some((p) => p.id === id)

export function parsePath(loc = window.location) {
  // Ancienne forme #/page/section : on la convertit une fois.
  if (loc.hash.startsWith('#/')) {
    const [first, second] = loc.hash.slice(2).split('/')
    if (!first) return { page: 'accueil', section: null }
    if (known(first)) return { page: first, section: second || null }
    return { page: pageOf(first).id, section: first }
  }
  const slug = loc.pathname.replace(/^\/+|\/+$/g, '').split('/')[0]
  const section = loc.hash ? decodeURIComponent(loc.hash.slice(1)) || null : null
  if (!slug) return { page: 'accueil', section }
  if (known(slug)) return { page: slug, section }
  return { page: '404', section: null }
}

export const hrefFor = (page, section) => `${page === 'accueil' ? '/' : `/${page}`}${section ? `#${section}` : ''}`

const emit = () => window.dispatchEvent(new Event('routechange'))

export function navigate(page, section = null) {
  const href = hrefFor(page, section)
  // Même page : on met l'adresse à jour et on défile directement vers la partie demandée.
  if (page === parsePath().page) {
    window.history.replaceState(null, '', href)
    scrollToId(section || 'top')
    return
  }
  window.history.pushState(null, '', href)
  emit()
}

export function useRoute() {
  const [route, setRoute] = useState(() => parsePath())
  useEffect(() => {
    // Ancienne adresse à ancre : on réécrit l'URL sans recharger.
    if (window.location.hash.startsWith('#/')) {
      const r = parsePath()
      window.history.replaceState(null, '', hrefFor(r.page, r.section))
    }
    const onChange = () => setRoute(parsePath())
    window.addEventListener('popstate', onChange)
    window.addEventListener('routechange', onChange)
    return () => {
      window.removeEventListener('popstate', onChange)
      window.removeEventListener('routechange', onChange)
    }
  }, [])
  return route
}

// Lien interne : garde une vraie adresse (clic droit, nouvel onglet) et passe par navigate.
export function linkProps(page, section = null, after) {
  return {
    href: hrefFor(page, section),
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
      e.preventDefault()
      after?.()
      navigate(page, section)
    },
  }
}
