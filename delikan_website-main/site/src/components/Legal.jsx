import { CABINET, LEGAL, SITE } from '../data'
import { linkProps } from '../router'
import Todo from './Todo'

const Block = ({ title, children }) => (
  <div className="legal__block">
    <h2 className="legal__title">{title}</h2>
    <div className="legal__body">{children}</div>
  </div>
)

// Mentions légales : LCEN (loi n° 2004-575, art. 6) et informations propres à une profession de santé réglementée.
export function Mentions() {
  return (
    <section className="section legal" id="mentions">
      <div className="container legal__wrap">
        <Block title="Éditeur du site">
          <p>
            {LEGAL.editeur}
            <br />
            {CABINET.street}, {CABINET.city}
            <br />
            Téléphone : <a href={CABINET.phoneHref}>{CABINET.phone}</a>
            <br />
            E-mail : <Email value={LEGAL.email} />
            <br />
            SIRET : <Todo value={LEGAL.siret}>numéro SIRET</Todo>
            {LEGAL.structure && (
              <>
                <br />
                Forme d’exercice : {LEGAL.structure}
              </>
            )}
          </p>
        </Block>

        <Block title="Profession réglementée">
          <p>
            Titre professionnel : chirurgien-dentiste (France).
            <br />
            Diplôme : <Todo value={LEGAL.diplome}>diplôme d’État, université et année d’obtention</Todo>
            <br />
            Numéro RPPS : {CABINET.rpps} (
            <a href={CABINET.annuaire} target="_blank" rel="noreferrer">
              vérifier sur santé.fr
            </a>
            )
            <br />
            Inscription : {LEGAL.ordre}.
            <br />
            Règles professionnelles : code de déontologie des chirurgiens-dentistes, articles R.4127-201 et suivants du
            Code de la santé publique (
            <a
              href="https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072665/LEGISCTA000006196413/"
              target="_blank"
              rel="noreferrer"
            >
              Légifrance
            </a>
            ).
            <br />
            Conventionnement : {LEGAL.convention} Organisme : Assurance Maladie.
          </p>
          <p className="muted">
            Le Dr Delikan est omnipraticien : ses orientations déclarées à l’Ordre sont l’omnipratique (réalisation
            de l’ensemble des orientations) et l’odontologie chirurgicale. L’implantologie et la chirurgie occupent une large part de sa pratique : ce ne
            sont pas des spécialités au sens du Code de la santé publique. Les diplômes universitaires (D.U.) et le
            certificat d’études supérieures (C.E.S.) mentionnés sur ce site ne sont pas des spécialités.
          </p>
        </Block>

        <Block title="Encart ordinal">
          <Ordre />
        </Block>

        <Block title="Directeur de la publication">
          <p>{LEGAL.directeur}</p>
        </Block>

        <Block title="Hébergement">
          <p>
            <Todo value={LEGAL.hebergeur}>nom, adresse et téléphone de l’hébergeur</Todo>
          </p>
        </Block>

        <Block title="Contenus et propriété intellectuelle">
          <p>
            Les textes, le logo et les éléments graphiques de ce site sont la propriété du cabinet. Toute reproduction
            sans autorisation est interdite. {LEGAL.conception} Les polices utilisées (Inter Tight, Oswald, JetBrains Mono,
            Bodoni Moda) sont distribuées sous licence libre SIL Open Font License.
          </p>
          <p>
            Les informations de ce site sont données à titre général et ne remplacent pas une consultation. Elles ne
            constituent ni un diagnostic ni une prescription.
          </p>
        </Block>

        <Block title="Données personnelles">
          <p>
            Voir la <a {...linkProps('confidentialite')}>politique de confidentialité et cookies</a>.
          </p>
        </Block>
      </div>
    </section>
  )
}

// Encart ordinal : informations déclarées par le praticien à l'Ordre national des chirurgiens-dentistes, reprises
// telles qu'elles figurent sur sa fiche (spécialités qualifiées et orientations professionnelles).
const SPECIALITES = ['Chirurgie orale', 'Médecine bucco-dentaire', 'Orthopédie dento-faciale | Orthodontie']
const ORIENTATIONS = [
  ['Omnipratique (réalisation de l’ensemble des orientations)', true],
  ['Endodontie'],
  ['Odontologie chirurgicale', true],
  ['Odontologie conservatrice'],
  ['Odontologie pédiatrique'],
  ['Orthodontie'],
  ['Parodontologie'],
  ['Prothèse'],
  ['Traitement des dysfonctions oro-faciales'],
]
const Check = ({ on, children }) => (
  <li className={on ? 'is-on' : ''}>
    <span className="ordre__box" aria-hidden>
      {on ? '✓' : ''}
    </span>
    {children}
    <span className="sr-only">{on ? ' : oui' : ' : non'}</span>
  </li>
)

export function Ordre() {
  return (
    <div className="ordre" id="ordre">
      <p className="ordre__head">Docteur</p>
      <p>
        Nom : <strong>Delikan</strong>
        <br />
        Prénom : <strong>Ibrahim</strong>
        <br />
        N° RPPS : <strong>{CABINET.rpps}</strong>
      </p>
      <p className="ordre__note">Les informations énoncées ci-dessous relèvent de la responsabilité pleine de ce praticien.</p>
      <div className="ordre__group ordre__group--off">
        <p className="ordre__head">Spécialiste qualifié(e) en</p>
        <ul>
          {SPECIALITES.map((s) => (
            <Check key={s}>{s}</Check>
          ))}
        </ul>
        <p className="ordre__note">Ces spécialités sont reconnues par le Conseil national de l’Ordre.</p>
      </div>
      <div className="ordre__group">
        <p className="ordre__head">Omnipraticien</p>
        <p>Orientations professionnelles des disciplines odontologiques :</p>
        <ul>
          {ORIENTATIONS.map(([o, on]) => (
            <Check key={o} on={on}>
              {o}
            </Check>
          ))}
        </ul>
        <p className="ordre__note">
          Les orientations professionnelles ne sont ni une spécialité reconnue, ni une compétence. Il s’agit d’une
          pratique personnelle déclarative non attestée par le Conseil national de l’Ordre.
        </p>
      </div>
    </div>
  )
}

// Adresse e-mail protégée des robots collecteurs : elle n'apparaît pas telle quelle dans le code de la page,
// elle est recomposée à l'affichage (anti-spam).
export function Email({ value }) {
  if (!value) return <Todo value={null}>adresse e-mail du cabinet</Todo>
  const [user, domain] = value.split('@')
  const open = (e) => {
    e.preventDefault()
    window.location.href = `mailto:${user}@${domain}`
  }
  return (
    <a href="#email" onClick={open} aria-label="Écrire au cabinet par e-mail">
      {user}
      <span aria-hidden>&#64;</span>
      <span className="sr-only">arobase</span>
      {domain}
    </a>
  )
}

const openCookies = (e) => {
  e.preventDefault()
  window.dispatchEvent(new Event('consent:open'))
}

// Politique de confidentialité (RGPD, art. 13) et cookies (lignes directrices et recommandation CNIL).
export function Confidentialite() {
  const audience = Boolean(SITE.analytics)
  return (
    <section className="section legal" id="confidentialite">
      <div className="container legal__wrap">
        <Block title="En résumé">
          <ul>
            <li>Ce site est un site d’information : il ne comporte aucun formulaire et ne collecte aucune donnée de santé.</li>
            <li>Aucune publicité, aucun réseau social, aucune revente de données.</li>
            <li>
              Aucun cookie non essentiel n’est déposé sans votre accord : vos choix se règlent dans la{' '}
              <a href="#cookies" onClick={openCookies}>
                gestion des cookies
              </a>
              .
            </li>
            <li>La prise de rendez-vous se fait sur Doctolib, responsable des données que vous y saisissez.</li>
          </ul>
        </Block>

        <Block title="Responsable du traitement">
          <p>
            {LEGAL.editeur}, {CABINET.street}, {CABINET.city}.
            <br />
            Téléphone : <a href={CABINET.phoneHref}>{CABINET.phone}</a> · E-mail : <Email value={LEGAL.email} />
          </p>
        </Block>

        <Block title="Données traitées lors de votre visite">
          <p>
            <strong>Journaux techniques.</strong> Comme pour tout site, l’hébergeur enregistre des journaux (adresse IP,
            date, page consultée, navigateur) nécessaires à la sécurité et au bon fonctionnement du site. Base légale :
            intérêt légitime (art. 6.1.f RGPD). Conservation : 12 mois au plus. Destinataire : l’hébergeur (voir les{' '}
            <a {...linkProps('mentions-legales')}>mentions légales</a>). L’hébergeur étant établi aux
            États-Unis, ces données peuvent y être traitées ; Cloudflare adhère au cadre de protection des données
            UE–États-Unis (Data Privacy Framework).
          </p>
          {audience && (
            <p>
              <strong>Mesure d’audience.</strong> Avec votre accord, un outil de mesure d’audience respectueux de la vie
              privée compte les visites de façon agrégée (pages vues, provenance, type d’appareil), sans publicité ni
              suivi d’un site à l’autre. Base légale : consentement (art. 6.1.a RGPD), retirable à tout moment.
              Conservation : 13 mois au plus.
            </p>
          )}
          <p>
            Les polices de caractères sont hébergées avec le site : aucune requête n’est envoyée à Google Fonts.
          </p>
          <p>
            <strong>Météo.</strong> La météo de Saint-Estève affichée en bas de page provient d’Open-Meteo
            (open-meteo.com). Votre navigateur interroge directement ce service, qui reçoit donc votre adresse IP comme
            pour tout site consulté ; aucune donnée vous concernant ne lui est transmise et aucun cookie n’est déposé.
          </p>
        </Block>

        <Block title="Cookies et traceurs">
          <p>Le site utilise uniquement :</p>
          <ul>
            <li>
              <strong>des éléments strictement nécessaires</strong>, exemptés de consentement : la mémorisation de vos
              choix de cookies (6 mois), dans votre navigateur ;
            </li>
            <li>
              <strong>la carte Google Maps</strong>, chargée seulement si vous l’acceptez : Google peut alors déposer des
              cookies et recevoir votre adresse IP, selon sa{' '}
              <a href="https://policies.google.com/privacy?hl=fr" target="_blank" rel="noreferrer">
                politique de confidentialité
              </a>{' '}
              ;
            </li>
            {audience && (
              <li>
                <strong>la mesure d’audience</strong>, seulement si vous l’acceptez.
              </li>
            )}
          </ul>
          <p>
            Refuser est aussi simple qu’accepter, et vous pouvez changer d’avis à tout moment depuis la{' '}
            <a href="#cookies" onClick={openCookies}>
              gestion des cookies
            </a>{' '}
            (lien en bas de chaque page). Vos choix sont redemandés au bout de 6 mois.
          </p>
        </Block>

        <Block title="Liens externes">
          <p>
            Les liens vers Doctolib, Google Maps, Apple Plans, Waze, santé.fr ou ameli.fr ouvrent des sites tiers, soumis
            à leurs propres politiques de confidentialité.
          </p>
        </Block>

        <Block title="Vos droits">
          <p>
            Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de
            portabilité sur vos données (art. 15 à 21 RGPD). Pour les exercer, contactez le cabinet par téléphone ou par
            courrier à l’adresse ci-dessus. Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une
            réclamation à la{' '}
            <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noreferrer">
              CNIL
            </a>
            .
          </p>
          <p>
            Vos données médicales, lorsque vous êtes patient du cabinet, sont traitées au cabinet dans le respect du secret
            médical ; elles ne transitent jamais par ce site.
          </p>
        </Block>

        <p className="legal__updated">Dernière mise à jour : octobre 2026.</p>
      </div>
    </section>
  )
}

// Conditions générales d'utilisation du site.
export function Cgu() {
  return (
    <section className="section legal" id="cgu">
      <div className="container legal__wrap">
        <Block title="Objet">
          <p>
            Les présentes conditions encadrent l’utilisation du site du cabinet dentaire du {CABINET.doctor}. En
            consultant le site, vous les acceptez. Le site est accessible gratuitement, sans inscription.
          </p>
        </Block>

        <Block title="Un site d’information">
          <p>
            Le site présente le cabinet, ses soins et ses modalités d’accès. Ses contenus sont donnés à titre d’information
            générale : ils ne remplacent pas une consultation et ne constituent ni un diagnostic, ni une prescription, ni
            une promesse de résultat. Seul un examen au cabinet permet d’évaluer votre situation.
          </p>
          <p>
            Les animations et illustrations (images de synthèse) ont une visée pédagogique et ne représentent pas de
            patients réels.
          </p>
        </Block>

        <Block title="Prise de rendez-vous">
          <p>
            La prise de rendez-vous en ligne est assurée par Doctolib, service tiers soumis à ses propres conditions
            d’utilisation. Le site ne propose aucun formulaire et ne collecte aucune donnée personnelle de santé. En cas
            d’urgence en dehors des heures d’ouverture, composez le <a href="tel:15">15</a>.
          </p>
        </Block>

        <Block title="Propriété intellectuelle">
          <p>
            Les textes, photographies, animations, le logo et les éléments graphiques du site sont protégés. Toute
            reproduction ou réutilisation, totale ou partielle, sans autorisation écrite du cabinet est interdite.
          </p>
        </Block>

        <Block title="Liens vers d’autres sites">
          <p>
            Les liens vers des sites tiers (Doctolib, cartes et itinéraires, annuaires de santé) sont fournis pour votre
            commodité ; le cabinet n’est pas responsable de leur contenu ni de leur disponibilité.
          </p>
        </Block>

        <Block title="Responsabilité et disponibilité">
          <p>
            Le cabinet veille à l’exactitude et à la mise à jour des informations, sans pouvoir garantir l’absence
            d’erreur. Le site peut être interrompu pour maintenance. Le cabinet ne saurait être tenu responsable d’un
            dommage résultant de l’utilisation du site ou de l’impossibilité d’y accéder.
          </p>
        </Block>

        <Block title="Données personnelles et cookies">
          <p>
            Voir la <a {...linkProps('confidentialite')}>politique de confidentialité et cookies</a>.
          </p>
        </Block>

        <Block title="Droit applicable">
          <p>
            Les présentes conditions sont soumises au droit français. Pour toute question, contactez le cabinet au{' '}
            <a href={CABINET.phoneHref}>{CABINET.phone}</a>.
          </p>
        </Block>

        <p className="legal__updated">Dernière mise à jour : octobre 2026.</p>
      </div>
    </section>
  )
}
