import { useEffect, useState } from 'react'
import { SITE } from '../data'

// Choix de cookies du visiteur (recommandation CNIL du 17 septembre 2020) :
// - rien d'optionnel n'est chargé avant un choix explicite ;
// - le choix est mémorisé 6 mois dans le navigateur, puis redemandé ;
// - il peut être modifié à tout moment (lien « Cookies » en bas de page, événement « consent:open »).
const KEY = 'delikan-consent'
const MAX_AGE = 1000 * 60 * 60 * 24 * 182

// Catégories proposées. La mesure d'audience n'apparaît que si un outil est configuré (SITE.analytics).
export const CATEGORIES = [
  {
    id: 'maps',
    label: 'Carte Google Maps',
    text: 'Affiche le plan d’accès sur la page Contact. Google peut déposer des cookies et recevoir votre adresse IP.',
  },
  {
    id: 'analytics',
    label: 'Mesure d’audience',
    text: 'Compte les visites de façon anonyme et agrégée pour améliorer le site. Sans publicité.',
    when: () => Boolean(SITE.analytics),
  },
].filter((c) => !c.when || c.when())

export function readConsent() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!c || Date.now() - c.date > MAX_AGE) return null
    return c
  } catch {
    return null
  }
}

export function saveConsent(choices) {
  const c = { ...choices, date: Date.now() }
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    /* stockage indisponible : le choix vaut pour cette visite */
  }
  window.__consent = c
  window.dispatchEvent(new Event('consentchange'))
}

export function useConsent() {
  const [c, setC] = useState(() => window.__consent || readConsent())
  useEffect(() => {
    const on = () => setC(window.__consent || readConsent())
    window.addEventListener('consentchange', on)
    return () => window.removeEventListener('consentchange', on)
  }, [])
  return c
}
