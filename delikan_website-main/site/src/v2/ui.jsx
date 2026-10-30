import { useEffect, useRef, useState } from 'react'
import { CABINET, HOURS } from '../data'

// Petites briques de la version 2 (inspirée de l'écriture éditoriale de bymonolog.com) :
// étiquettes en police mono, boutons noirs à flèche, et la grille « colonne étroite + grand contenu ».

// Étiquette mono, avec un point devant (« • Infos pratiques ») ou entre parenthèses (« (Notre approche) »).
export function Tag({ children, dot = false, paren = false, className = '' }) {
  return (
    <span className={`tag ${dot ? 'tag--dot' : ''} ${className}`}>
      {paren ? `(${children})` : children}
    </span>
  )
}

// Bouton : libellé + carré à flèche. `variant` : dark | light | line.
export function Btn({ href, children, variant = 'dark', external = false, arrow = '↗', className = '', ...rest }) {
  const ext = external ? { target: '_blank', rel: 'noreferrer' } : {}
  return (
    <a className={`btn2 btn2--${variant} ${className}`} href={href} {...ext} {...rest}>
      <span className="btn2__label">{children}</span>
      <span className="btn2__arrow" aria-hidden>
        <span>{arrow}</span>
        <span>{arrow}</span>
      </span>
    </a>
  )
}

// L'unique action principale du site, partout la même : « Prendre rendez-vous » (Doctolib), bouton plein.
// Les autres actions (téléphone, en savoir plus) sont des boutons secondaires, au trait.
export const BookBtn = ({ children = 'Prendre rendez-vous', ...p }) => (
  <Btn href={CABINET.doctolib} external {...p}>
    {children}
  </Btn>
)

// Grille de base : une colonne étroite (souvent collante) et le contenu principal.
export function Split({ aside, children, className = '', sticky = true }) {
  return (
    <div className={`split ${className}`}>
      <aside className={`split__aside ${sticky ? 'is-sticky' : ''}`}>{aside}</aside>
      <div className="split__main">{children}</div>
    </div>
  )
}

// Petit panneau qui s'ouvre sous un élément cliquable (choix du GPS, horaires de la semaine).
// Se ferme au clic à côté ou avec Échap.
export function Pop({ trigger, children, className = '', label }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  useEffect(() => {
    if (!open) return
    const out = (e) => !root.current?.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', out)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', out)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <div className={`pop ${open ? 'is-open' : ''} ${className}`} ref={root}>
      <button
        type="button"
        className="pop__trigger"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
      >
        {trigger}
      </button>
      {open && (
        <div className="pop__panel" role="dialog" aria-label={label}>
          {children}
        </div>
      )}
    </div>
  )
}

// Itinéraire : les trois applications de navigation courantes.
const [LAT, LNG] = [42.7161369, 2.8553357]
export const GPS = [
  { name: 'Google Maps', href: `https://www.google.com/maps/dir/?api=1&destination=${LAT},${LNG}` },
  { name: 'Plans (Apple)', href: `https://maps.apple.com/?daddr=${LAT},${LNG}&q=Cabinet%20dentaire%20Delikan` },
  { name: 'Waze', href: `https://waze.com/ul?ll=${LAT},${LNG}&navigate=yes` },
]
export function GpsList() {
  return (
    <ul className="pop__list">
      {GPS.map((g) => (
        <li key={g.name}>
          <a href={g.href} target="_blank" rel="noreferrer">
            {g.name}
            <span aria-hidden>↗</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

// Horaires de toute la semaine, le jour courant mis en avant.
export function WeekHours() {
  const [today, setToday] = useState(-1)
  useEffect(() => setToday((new Date().getDay() + 6) % 7), [])
  return (
    <ul className="pop__hours">
      {HOURS.map((h, i) => (
        <li key={h.day} className={i === today ? 'is-today' : ''}>
          <span>{h.day}</span>
          <span>{h.time}</span>
        </li>
      ))}
    </ul>
  )
}
