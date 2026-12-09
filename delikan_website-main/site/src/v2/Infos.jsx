import { useEffect, useRef, useState } from 'react'
import { CABINET, HOURS } from '../data'
import { GPS, WhatsAppLogo, waProps } from './ui'

// Logo Doctolib : carré bleu de la marque, « D » blanc penché.
function DoctolibLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="infos3__logo infos3__logo--doc">
      <rect width="24" height="24" rx="4" fill="#107ACA" />
      <path
        d="M7.6 7.4c1.2-.4 2.9-.6 4.6-.6 3.3 0 5 2 4.5 4.9-.5 3.4-3 5.5-6.6 5.5H8.4M11.2 7.1 9.5 17.2"
        fill="none"
        stroke="#fff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// « 8h30 – 13h00 » → [510, 780] en minutes ; « Fermé » → null.
function range(time) {
  const m = time.match(/(\d+)h(\d+)\s*–\s*(\d+)h(\d+)/)
  return m ? [m[1] * 60 + +m[2], m[3] * 60 + +m[4]] : null
}

// Ouvert ou fermé en ce moment, calculé dans le navigateur (heure locale du visiteur).
function useStatus() {
  const [state, setState] = useState({ today: -1, open: null })
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const today = (now.getDay() + 6) % 7
      const r = range(HOURS[today].time)
      const min = now.getHours() * 60 + now.getMinutes()
      setState({ today, open: !!r && min >= r[0] && min < r[1] })
    }
    tick()
    const id = setInterval(tick, 60000)
    return () => clearInterval(id)
  }, [])
  return state
}

// Logos des applications d'itinéraire, dessinés simplement pour rester légers et nets.
const GPS_LOGOS = {
  'Google Maps': (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z" fill="#EA4335" />
      <path d="M12 2C8.1 2 5 5.1 5 9c0 1.4.5 3 1.3 4.6L12 7.9V2z" fill="#4285F4" />
      <path d="M6.3 13.6c.6 1.2 1.3 2.4 2.1 3.5L15.6 10 12 7.9z" fill="#FBBC04" opacity=".95" />
      <path d="M8.4 17.1C10.1 19.6 12 22 12 22s3.3-3.7 5.3-7.6L15.6 10z" fill="#34A853" />
      <circle cx="12" cy="9" r="2.6" fill="#fff" />
    </svg>
  ),
  'Plans (Apple)': (
    <svg viewBox="0 0 24 24" aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#f4f2ec" />
      <path d="M2 15 15 2h4L2 19z" fill="#bfe6a8" />
      <path d="M9 22 22 9v4l-9 9z" fill="#f6d88b" />
      <path d="M17.2 6.8 7 11.2l4.5 1.3 1.3 4.5z" fill="#0A84FF" />
    </svg>
  ),
  Waze: (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12.5 3.5c4.4 0 8 3.1 8 7.1 0 2.4-1.3 4.4-3.3 5.6H9.6c-3 0-5.6-1.5-5.6-4 0-1 .5-1.4 1-1.9C5.6 6.6 8.6 3.5 12.5 3.5z"
        fill="#33CCFF"
        stroke="#0f0e0c"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="10.4" cy="9.6" r="1" fill="#0f0e0c" />
      <circle cx="15" cy="9.6" r="1" fill="#0f0e0c" />
      <path d="M10.2 12.3c1.1 1.1 3.3 1.1 4.4 0" fill="none" stroke="#0f0e0c" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="8.8" cy="18.2" r="1.9" fill="#0f0e0c" />
      <circle cx="16" cy="18.2" r="1.9" fill="#0f0e0c" />
    </svg>
  ),
}
const GPS_LABEL = { 'Plans (Apple)': 'Apple Plans' }

// Petit bouton gris qui copie l'adresse complète dans le presse-papiers.
function CopyAddress() {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${CABINET.street.replace('’', "'")}, ${CABINET.city}`)
      setDone(true)
      setTimeout(() => setDone(false), 1800)
    } catch {
      /* presse-papiers indisponible : rien à faire */
    }
  }
  return (
    <button type="button" className="infos3__copy" onClick={copy} aria-label="Copier l’adresse">
      {done ? (
        <span className="infos3__copied">Copiée</span>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden>
          <rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      )}
    </button>
  )
}

// Horaires repliés : le jour en cours en grand, la semaine dans un menu déroulant qui passe par-dessus
// la page au lieu d'agrandir la carte. Le bouton a l'allure d'une petite page d'agenda.
function HoursMenu({ today }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const out = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', out)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', out)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  const day = HOURS[today] || HOURS[0]

  return (
    <div className={`infos3__menu ${open ? 'is-open' : ''}`} ref={ref}>
      <p className="infos3__big">
        {day.time}
        <span>Aujourd’hui{today >= 0 ? `, ${day.day.toLowerCase()}` : ''}</span>
      </p>
      <button type="button" className="infos3__agenda" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        Voir plus
      </button>
      <ul className="infos3__hours" hidden={!open}>
        {HOURS.map((h, i) => (
          <li key={h.day} className={i === today ? 'is-today' : ''}>
            <span>{h.day}</span>
            <span>{h.time}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Infos() {
  const { today, open } = useStatus()

  return (
    <section className="infos3" id="infos" aria-labelledby="infos-titre">
      {/* Titre pour les lecteurs d'écran seulement : la section suit directement la photo. */}
      <h2 className="sr-only" id="infos-titre">
        Infos pratiques
      </h2>

      <div className="infos3__grid">
        {/* Adresse, copie en un clic, et les trois applications d'itinéraire. */}
        <div className="infos3__card" data-reveal>
          <span className="infos3__badge">Adresse</span>
          <div className="infos3__addr">
            <p className="infos3__big">
              {CABINET.street}
              <span>{CABINET.city}</span>
            </p>
            <CopyAddress />
          </div>
          <p className="infos3__note">Itinéraire avec :</p>
          <ul className="infos3__gps">
            {GPS.map((g) => (
              <li key={g.name}>
                <a href={g.href} target="_blank" rel="noreferrer" aria-label={`Itinéraire avec ${GPS_LABEL[g.name] || g.name}`}>
                  <span className="infos3__round">{GPS_LOGOS[g.name]}</span>
                  <span className="infos3__gps-name">{GPS_LABEL[g.name] || g.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Horaires : jour en cours, la semaine dans le menu « Voir plus ». */}
        <div className="infos3__card" data-reveal data-delay="0.08">
          {/* Même pastille que les autres cartes, pour que les titres s'alignent. */}
          <p className={`infos3__badge infos3__status ${open ? 'is-open' : ''}`}>
            <i aria-hidden />
            {open === null ? 'Horaires' : open ? 'Ouvert en ce moment' : 'Fermé en ce moment'}
          </p>
          <HoursMenu today={today} />
          <p className="infos3__note">Uniquement sur rendez-vous.</p>
        </div>

        {/* Doctolib : réservation en ligne. */}
        <a className="infos3__card infos3__app" href={CABINET.doctolib} target="_blank" rel="noreferrer" data-reveal data-delay="0.16">
          <span className="infos3__badge">En ligne · à toute heure</span>
          <span className="infos3__big">
            <span className="infos3__name">
              Doctolib
              <DoctolibLogo />
            </span>
            <span>Choisissez votre créneau et réservez en ligne</span>
          </span>
          <span className="infos3__pill infos3__pill--doc">
            Réserver
            {/* Chevron « › », comme sur les boutons de Doctolib. */}
            <svg className="infos3__chev" viewBox="0 0 24 24" aria-hidden>
              <path d="m9 5 7 7-7 7" />
            </svg>
          </span>
        </a>

        {/* WhatsApp : urgences et questions, à toute heure. Lien à brancher dans data.js. */}
        <a
          className="infos3__card infos3__app"
          {...waProps()}
          data-reveal
          data-delay="0.24"
        >
          <span className="infos3__badge">24h/24 · 7j/7</span>
          <span className="infos3__big">
            <span className="infos3__name">
              WhatsApp
              <WhatsAppLogo className="infos3__logo infos3__logo--wa" />
            </span>
            <span>Urgences dentaires et toutes vos questions</span>
          </span>
          <span className="infos3__pill infos3__pill--wa">
            Ajouter
            {/* La flèche d'envoi de message de WhatsApp. */}
            <svg viewBox="0 0 24 24" aria-hidden className="infos3__send">
              <path fill="currentColor" d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </span>
          <span className="infos3__note">
            Urgence vitale : composez le <strong>15</strong>.
          </span>
        </a>
      </div>
    </section>
  )
}
