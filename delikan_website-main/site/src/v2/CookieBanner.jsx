import { useEffect, useRef, useState } from 'react'
import { linkProps } from '../router'
import { setScrollLocked } from '../smoothScroll'
import { CATEGORIES, readConsent, saveConsent } from './consent'

// Fenêtre cookies : au premier passage, le site reste voilé tant que le visiteur n'a pas fait de choix.
// « Continuer sans accepter » (en haut à droite, comme le recommande la CNIL) vaut refus et ferme la fenêtre ;
// « Tout accepter » et « Personnaliser » sont les deux boutons. Elle réapparaît depuis le lien « Cookies ».
export default function CookieBanner() {
  const [open, setOpen] = useState(() => !readConsent())
  const [custom, setCustom] = useState(false)
  const [choice, setChoice] = useState(() => {
    const c = readConsent() || {}
    return Object.fromEntries(CATEGORIES.map((k) => [k.id, Boolean(c[k.id])]))
  })
  const box = useRef(null)

  useEffect(() => {
    const show = () => {
      const c = readConsent() || {}
      setChoice(Object.fromEntries(CATEGORIES.map((k) => [k.id, Boolean(c[k.id])])))
      setCustom(true)
      setOpen(true)
    }
    window.addEventListener('consent:open', show)
    return () => window.removeEventListener('consent:open', show)
  }, [])

  // Page bloquée derrière la fenêtre : pas de défilement, le clavier reste dans la fenêtre.
  useEffect(() => {
    if (!open) return
    setScrollLocked(true)
    box.current?.focus()
    const trap = (e) => {
      if (e.key !== 'Tab') return
      const items = box.current.querySelectorAll('button, a[href], input')
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', trap)
    return () => {
      document.removeEventListener('keydown', trap)
      setScrollLocked(false)
    }
  }, [open])

  const all = (v) => {
    saveConsent(Object.fromEntries(CATEGORIES.map((k) => [k.id, v])))
    setOpen(false)
  }

  if (!open) return null
  return (
    <div className="cookies-veil">
      <div className="cookies" role="dialog" aria-modal="true" aria-labelledby="cookies-title" tabIndex={-1} ref={box}>
        <button type="button" className="cookies__skip" onClick={() => all(false)}>
          Continuer sans accepter →
        </button>
        <p id="cookies-title" className="cookies__title">
          Vos choix de cookies
        </p>
        <p className="cookies__text">
          Ce site n’utilise aucun cookie publicitaire. Certains contenus (carte
          {CATEGORIES.some((c) => c.id === 'analytics') ? ', mesure d’audience' : ''}) ne se chargent qu’avec votre
          accord.{' '}
          <a {...linkProps('confidentialite', null, () => setOpen(false))}>En savoir plus</a>
        </p>

        {custom && (
          <ul className="cookies__list">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={choice[c.id]}
                    onChange={(e) => setChoice((s) => ({ ...s, [c.id]: e.target.checked }))}
                  />
                  <span>
                    <strong>{c.label}</strong>
                    <small>{c.text}</small>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}

        <div className="cookies__actions">
          {custom ? (
            <button
              type="button"
              className="cookies__btn"
              onClick={() => {
                saveConsent(choice)
                setOpen(false)
              }}
            >
              Enregistrer mes choix
            </button>
          ) : (
            <button type="button" className="cookies__btn" onClick={() => setCustom(true)}>
              Personnaliser
            </button>
          )}
          <button type="button" className="cookies__btn cookies__btn--main" onClick={() => all(true)}>
            Tout accepter
          </button>
        </div>
      </div>
    </div>
  )
}
