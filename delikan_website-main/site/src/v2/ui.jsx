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
export function Btn({ href, children, variant = 'dark', external = false, className = '', ...rest }) {
  const ext = external ? { target: '_blank', rel: 'noreferrer' } : {}
  return (
    <a className={`btn2 btn2--${variant} ${className}`} href={href} {...ext} {...rest}>
      <span className="btn2__label">{children}</span>
    </a>
  )
}

// L'unique action principale du site, partout la même : « Prendre rendez-vous » (Doctolib), bouton plein.
// Les autres actions (téléphone, en savoir plus) sont des boutons secondaires, au trait.
export const BookBtn = ({ children = 'Prendre rendez-vous', ...p }) => (
  <Btn href={CABINET.doctolib} external {...p} variant="gold">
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

// Logo WhatsApp (glyphe officiel, une seule couleur).
// Props d'un lien WhatsApp. Tant que le lien n'est pas réglé (CABINET.whatsapp vide dans data.js), le lien
// reste cliquable mais ne mène nulle part : il affiche le message « bientôt disponible » (QuickContact.jsx).
export const WA_SOON = 'wa-bientot'
export function waProps(onClick) {
  if (CABINET.whatsapp) return { href: CABINET.whatsapp, target: '_blank', rel: 'noreferrer', onClick }
  return {
    href: '#whatsapp',
    'data-bientot': '',
    onClick: (e) => {
      e.preventDefault()
      onClick?.(e)
      window.dispatchEvent(new Event(WA_SOON))
    },
  }
}

export function WhatsAppLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"
      />
    </svg>
  )
}
