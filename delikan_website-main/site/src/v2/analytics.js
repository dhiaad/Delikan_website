import { SITE } from '../data'

// Mesure d'audience, chargée uniquement après accord (voir consent.js) et seulement si un outil est configuré
// dans SITE.analytics. Deux outils respectueux de la vie privée sont prévus : Plausible (sans cookie, hébergé en
// Europe) et Matomo. Aucun script n'est chargé tant que le visiteur n'a pas accepté.
let started = false

export function startAnalytics() {
  const a = SITE.analytics
  if (started || !a) return
  started = true
  if (a.provider === 'plausible') {
    window.plausible =
      window.plausible ||
      function plausible() {
        ;(window.plausible.q = window.plausible.q || []).push(arguments)
      }
    const s = document.createElement('script')
    s.defer = true
    s.dataset.domain = a.domain
    s.src = 'https://plausible.io/js/script.js'
    document.head.appendChild(s)
  }
  if (a.provider === 'matomo') {
    const q = (window._paq = window._paq || [])
    q.push(['setTrackerUrl', `${a.url}/matomo.php`], ['setSiteId', String(a.siteId)], ['enableLinkTracking'])
    const s = document.createElement('script')
    s.async = true
    s.src = `${a.url}/matomo.js`
    document.head.appendChild(s)
  }
}

// Page vue (changement de page sans rechargement). Plausible suit l'historique tout seul.
export function trackPage(path, title) {
  if (!started) return
  if (SITE.analytics?.provider === 'matomo') {
    window._paq.push(['setCustomUrl', path], ['setDocumentTitle', title], ['trackPageView'])
  }
}
