import { CABINET } from '../data'
import { linkProps } from '../router'
import { readConsent, saveConsent, useConsent } from '../v2/consent'

// Carte Google Maps chargée uniquement après accord du visiteur (recommandation CNIL sur les contenus tiers) :
// tant qu'il n'a pas accepté (ici ou dans la bannière cookies), aucune requête ne part vers Google.
export default function MapConsent() {
  const consent = useConsent()
  const ok = Boolean(consent?.maps)
  const accept = () => saveConsent({ ...(readConsent() || {}), maps: true })

  if (ok) {
    return (
      <iframe title="Plan d’accès au cabinet" src={CABINET.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    )
  }

  return (
    <div className="map-consent">
      <p className="map-consent__title">Plan d’accès</p>
      <p className="map-consent__text">
        La carte est fournie par Google Maps. En l’affichant, vous acceptez que Google dépose des cookies et reçoive votre
        adresse IP.{' '}
        <a href="https://policies.google.com/privacy?hl=fr" target="_blank" rel="noreferrer">
          Politique de Google
        </a>{' '}
        · <a {...linkProps('confidentialite')}>Notre politique de confidentialité</a>
      </p>
      <div className="map-consent__actions">
        <button type="button" className="btn btn--sm" onClick={accept}>
          Afficher la carte
        </button>
        <a className="map-consent__alt" href={CABINET.maps} target="_blank" rel="noreferrer">
          Ouvrir dans Google Maps ↗
        </a>
      </div>
    </div>
  )
}
