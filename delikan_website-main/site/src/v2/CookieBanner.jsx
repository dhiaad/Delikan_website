import { useEffect, useState } from 'react'
import { linkProps } from '../router'
import { CATEGORIES, readConsent, saveConsent } from './consent'

// Bannière cookies : discrète, en bas à gauche. « Tout refuser » et « Tout accepter » ont le même poids,
// « Personnaliser » permet de choisir catégorie par catégorie. Elle réapparaît depuis le lien « Cookies ».
export default function CookieBanner() {
  const [open, setOpen] = useState(() => !readConsent())
  const [custom, setCustom] = useState(false)
  const [choice, setChoice] = useState(() => {
    const c = readConsent() || {}
    return Object.fromEntries(CATEGORIES.map((k) => [k.id, Boolean(c[k.id])]))
  })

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

  const all = (v) => {
    saveConsent(Object.fromEntries(CATEGORIES.map((k) => [k.id, v])))
    setOpen(false)
  }

  if (!open) return null
  return (
    <div className="cookies" role="dialog" aria-modal="false" aria-labelledby="cookies-title">
      <p id="cookies-title" className="cookies__title">
        Vos choix de cookies
      </p>
      <p className="cookies__text">
        Ce site n’utilise aucun cookie publicitaire. Certains contenus (carte
        {CATEGORIES.some((c) => c.id === 'analytics') ? ', mesure d’audience' : ''}) ne se chargent qu’avec votre accord.{' '}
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
        <button type="button" className="cookies__btn" onClick={() => all(false)}>
          Tout refuser
        </button>
        <button type="button" className="cookies__btn" onClick={() => all(true)}>
          Tout accepter
        </button>
        {custom ? (
          <button
            type="button"
            className="cookies__link"
            onClick={() => {
              saveConsent(choice)
              setOpen(false)
            }}
          >
            Enregistrer mes choix
          </button>
        ) : (
          <button type="button" className="cookies__link" onClick={() => setCustom(true)}>
            Personnaliser
          </button>
        )}
      </div>
    </div>
  )
}
