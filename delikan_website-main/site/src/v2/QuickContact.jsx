// Contact toujours à portée de main, sur toutes les pages.
//   · Téléphone et tablette : barre fixe en bas de l'écran. WhatsApp en premier et en plus grand (canal à
//     privilégier), le rendez-vous Doctolib à côté.
//   · Ordinateur : bouton WhatsApp rond en bas à droite (le rendez-vous est déjà dans la barre du haut).
//   · Partout : une petite bulle d'invitation à écrire sur WhatsApp, une seule fois par visite, après quelques
//     secondes ou un peu de lecture. Elle se ferme d'un clic et ne revient pas pendant la visite.
// Le lien WhatsApp se règle dans data.js (CABINET.whatsapp) ; en attendant, un clic affiche « bientôt disponible ».
import { useEffect, useState } from 'react'
import { CABINET } from '../data'
import { useConsent } from './consent'
import { WA_SOON, WhatsAppLogo, waProps } from './ui'

const SEEN = 'delikan-wa-bulle' // mémoire de la visite : bulle déjà montrée ou fermée

// La bulle apparaît après 7 s ou un tiers de page lu, si la fenêtre des cookies est déjà réglée.
function useNudge(ready) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!ready || sessionStorage.getItem(SEEN)) return
    const open = () => {
      sessionStorage.setItem(SEEN, '1')
      setShow(true)
      cleanup()
    }
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      if (max > 0 && scrollY / max > 0.33) open()
    }
    const t = setTimeout(open, 7000)
    addEventListener('scroll', onScroll, { passive: true })
    const cleanup = () => {
      clearTimeout(t)
      removeEventListener('scroll', onScroll)
    }
    return cleanup
  }, [ready])
  return [show, () => setShow(false)]
}

// Message « WhatsApp bientôt disponible », affiché 3 s à chaque clic sur un lien WhatsApp pas encore réglé.
function useSoon() {
  const [n, setN] = useState(0) // compteur de clics : relance l'affichage à chaque clic
  useEffect(() => {
    const on = () => setN((k) => k + 1)
    addEventListener(WA_SOON, on)
    return () => removeEventListener(WA_SOON, on)
  }, [])
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!n) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 3000)
    return () => clearTimeout(t)
  }, [n])
  return show
}

export default function QuickContact() {
  const consent = useConsent()
  const [nudge, close] = useNudge(consent !== null)
  const soon = useSoon()

  return (
    <>
      {nudge && (
        <div className="qc-bulle" role="status">
          <button type="button" className="qc-bulle__close" onClick={close} aria-label="Fermer">
            ×
          </button>
          <p>
            <strong>Une question ?</strong> Écrivez au cabinet sur WhatsApp, on vous répond 24h/24, urgences
            comprises.
          </p>
          <a className="qc-bulle__go" {...waProps(close)}>
            <WhatsAppLogo />
            Écrire sur WhatsApp
          </a>
        </div>
      )}

      {/* Annonce lue aussi par les lecteurs d'écran (zone toujours présente, texte ajouté au clic). */}
      <p className={`qc-soon ${soon ? 'is-on' : ''}`} role="status">
        {soon && (
          <>
            <WhatsAppLogo />
            <span>
              <strong>WhatsApp bientôt disponible.</strong> En attendant, appelez le{' '}
              <a href={CABINET.phoneHref}>{CABINET.phone}</a>.
            </span>
          </>
        )}
      </p>

      {/* Ordinateur : bouton rond. */}
      <a className="qc-fab" {...waProps()} aria-label="Écrire au cabinet sur WhatsApp, 24h/24">
        <WhatsAppLogo />
      </a>

      {/* Téléphone et tablette : barre du bas. */}
      <nav className="qc-bar" aria-label="Contacter le cabinet">
        <a className="qc-bar__wa" {...waProps()}>
          <WhatsAppLogo />
          <span>
            WhatsApp
            <small>Réponse 24h/24</small>
          </span>
        </a>
        <a className="qc-bar__rdv" href={CABINET.doctolib} target="_blank" rel="noreferrer">
          Rendez-vous
        </a>
      </nav>
    </>
  )
}
