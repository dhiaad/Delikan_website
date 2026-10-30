import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  CABINET,
  DOCTOR,
  ENGAGEMENTS,
  ETAPES,
  FAQ,
  FOCUS,
  FORMATIONS,
  HONORAIRES,
  HOURS,
  LEGAL,
  QUALIFS,
  SOINS,
  VISITE,
} from '../data'
import { linkProps } from '../router'
import { scrollToId } from '../smoothScroll'
import Picture from '../components/Picture'
import MapConsent from '../components/MapConsent'
import Todo from '../components/Todo'
import { Mentions, Confidentialite, Cgu } from '../components/Legal'
import { BookBtn, Btn, Split, Tag } from './ui'
import { Faq, Journey, More, Quotes } from './scenes'
import { FilmPlayer } from './media'

// La dentition 3D (Three.js) n'est chargée que sur la page du cabinet, et seulement quand sa section approche :
// le premier écran s'affiche sans attendre ce module plus lourd.
const Denture3D = lazy(() => import('./Denture3D'))
function WhenNear({ children }) {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: '400px 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <div ref={ref}>{near && children}</div>
}

// En-tête des pages intérieures : fil d'Ariane et introduction à gauche, très grand titre à droite.
export function PageHead({ page, children }) {
  return (
    <section className="phead" id="top">
      <Split
        aside={
          <div className="phead__aside">
            <Tag className="phead__crumbs">
              <a {...linkProps('accueil')}>Accueil</a> / {page.label}
            </Tag>
            {/* Premier écran : affiché tout de suite, sans animation (chargement perçu plus rapide). */}
            <p>{page.lead}</p>
            <div data-reveal data-delay="0.1">
              <BookBtn />
            </div>
          </div>
        }
      >
        <h1 className="display phead__title" data-lines>
          {page.title} <em>{page.em}</em>
        </h1>
        {children}
      </Split>
    </section>
  )
}

// Sommaire de la page, en lignes mono cliquables.
function Toc({ items }) {
  return (
    <nav className="toc2" aria-label="Sur cette page" data-reveal>
      {items.map(([id, label], i) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={(e) => {
            e.preventDefault()
            scrollToId(id)
          }}
        >
          <span>{String(i + 1).padStart(2, '0')}</span>
          {label}
          <i aria-hidden>↓</i>
        </a>
      ))}
    </nav>
  )
}

/* ------------------------------------------------------------------------------------------------ */

export function Cabinet({ page }) {
  return (
    <>
      <PageHead page={page}>
        <Toc items={[['visite', 'Visite du cabinet'], ['engagements', 'Nos engagements'], ['etapes', 'Votre première visite']]} />
      </PageHead>

      <section className="gallery" id="visite">
        <Split aside={<Tag dot>Visite du cabinet</Tag>} sticky={false}>
          <h2 className="display display--m" data-lines>
            Entrez, <em>on vous fait visiter.</em>
          </h2>
        </Split>
        <div className="gallery__grid">
          {VISITE.map((v, i) => (
            <figure key={v.img} className={`gallery__item gallery__item--${i % 3}`} data-reveal data-delay={(i % 3) * 0.08}>
              <div className="gallery__img">
                <Picture name={v.img} alt={v.alt || v.title} sizes="(min-width: 900px) 32vw, 90vw" />
              </div>
              <figcaption>
                <Tag>{String(i + 1).padStart(2, '0')} / {String(VISITE.length).padStart(2, '0')}</Tag>
                <strong>{v.title}</strong>
                <span>{v.text}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="engage" id="engagements" data-tone="dark">
        <Split
          aside={
            <div className="engage__aside">
              <Tag dot>Nos engagements</Tag>
              <div className="engage__arch">
                <WhenNear>
                  <Suspense fallback={null}>
                    <Denture3D />
                  </Suspense>
                </WhenNear>
              </div>
            </div>
          }
        >
          <h2 className="display display--m" data-lines>
            La confiance, <em>dans chaque détail.</em>
          </h2>
          <ol className="rows">
            {ENGAGEMENTS.map((e, i) => (
              <li key={e.title} data-reveal>
                <span className="rows__n">{String(i + 1).padStart(2, '0')}</span>
                <strong>{e.title}</strong>
                <p>{e.text}</p>
              </li>
            ))}
          </ol>
        </Split>
      </section>

      <section className="steps" id="etapes">
        <Split aside={<Tag dot>Votre première visite</Tag>}>
          <h2 className="display display--m" data-lines>
            Trois étapes, <em>sans surprise.</em>
          </h2>
          <ol className="steps__list">
            {ETAPES.map((e, i) => (
              <li key={e.n} data-reveal data-delay={i * 0.08}>
                <span className="steps__n">{e.n}</span>
                <strong>{e.title}</strong>
                <p>{e.text}</p>
              </li>
            ))}
          </ol>
        </Split>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------------------------------------ */

export function Soins({ page }) {
  const [open, setOpen] = useState(0)
  return (
    <>
      <PageHead page={page} />
      <section className="soins2" id="soins">
        <Split aside={<Tag dot>{SOINS.length} domaines de soin</Tag>}>
          <ol className="soins2__list">
            {SOINS.map((s, i) => {
              const on = open === i
              return (
                <li key={s.title} className={on ? 'is-open' : ''}>
                  <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
                    <span className="soins2__n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="soins2__title">{s.title}</span>
                    {s.tag && <Tag className="soins2__tag">{s.tag}</Tag>}
                    <i aria-hidden />
                  </button>
                  <div className="soins2__panel" inert={!on}>
                    <div>
                      <div className="soins2__body">
                        <p>{s.text}</p>
                        <ul>
                          {s.points.map((p) => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
          <More page="implantologie">Le traitement implantaire en détail</More>
        </Split>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------------------------------------ */

const PARTS = [
  ['L’implant', 'Une racine artificielle en titane, posée dans l’os. L’os se lie directement à sa surface : c’est l’ostéo-intégration, décrite par le Pr Brånemark.'],
  ['Le pilier', 'La pièce intermédiaire, vissée dans l’implant. Elle traverse la gencive et sert de support à la dent.'],
  ['La couronne', 'La partie visible, en céramique, façonnée pour reprendre la forme et la teinte de vos dents.'],
]

export function Implantologie({ page }) {
  return (
    <>
      <PageHead page={page}>
        <Toc items={[['film', 'Un implant, trois pièces'], ['avantages', 'Pourquoi un implant'], ['traitement', 'Le traitement, étape par étape']]} />
      </PageHead>

      <section className="film-sec" id="film" data-tone="dark">
        <Split aside={<Tag dot>De la racine à la dent</Tag>}>
          <div className="film-sec__grid">
            <div>
              <h2 className="display display--m" data-lines>
                Un implant, <em>trois pièces.</em>
              </h2>
              <ol className="rows rows--tight">
                {PARTS.map(([t, x], i) => (
                  <li key={t} data-reveal>
                    <span className="rows__n">{String(i + 1).padStart(2, '0')}</span>
                    <strong>{t}</strong>
                    <p>{x}</p>
                  </li>
                ))}
              </ol>
            </div>
            <FilmPlayer />
          </div>
        </Split>
      </section>

      <section className="benefits" id="avantages">
        <Split aside={<Tag dot>Pourquoi un implant</Tag>}>
          <h2 className="display display--m" data-lines>
            Retrouver des dents <em>fixes et naturelles.</em>
          </h2>
          <div className="cards">
            {FOCUS.avantages.map((a, i) => (
              <div className="card" key={a.title} data-reveal data-delay={i * 0.06}>
                <Tag>{String(i + 1).padStart(2, '0')}</Tag>
                <strong>{a.title}</strong>
                <p>{a.text}</p>
              </div>
            ))}
          </div>
        </Split>
      </section>

      <section className="parcours" id="traitement" data-tone="dark">
        <h2 className="condensed parcours__title" data-lines>
          Le traitement
        </h2>
        <Journey steps={FOCUS.etapes} />
        <div className="parcours__cta" data-reveal>
          <BookBtn variant="light" />
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------------------------------------ */

export function Docteur({ page }) {
  return (
    <>
      <PageHead page={page} />
      <section className="praticien" id="docteur">
        <Split
          aside={
            <div className="praticien__photo">
              <Picture name="portrait" alt={`Portrait du ${CABINET.doctor}`} eager sizes="(min-width: 900px) 24vw, 80vw" />
            </div>
          }
        >
          <p className="praticien__intro" data-words>
            {DOCTOR.intro}
          </p>
          <p className="praticien__text" data-reveal>
            {DOCTOR.approche}
          </p>
          <Quotes />
          <dl className="figures">
            {DOCTOR.chiffres.map((c, i) => (
              <div key={c.t} data-reveal data-delay={i * 0.08}>
                <dt>{c.n}</dt>
                <dd>{c.t}</dd>
              </div>
            ))}
          </dl>
        </Split>
      </section>

      <section className="formations" data-tone="dark">
        <Split aside={<Tag dot>Formation universitaire</Tag>}>
          <ol className="timeline">
            {FORMATIONS.map((f) => (
              <li key={f.year + f.title} data-reveal>
                <span className="timeline__year">{f.year}</span>
                <strong>{f.title}</strong>
                <Tag>{f.school}</Tag>
              </li>
            ))}
          </ol>
        </Split>
      </section>

      <section className="domaines">
        <Split aside={<Tag dot>Domaines de pratique</Tag>}>
          <div className="cards">
            {DOCTOR.domaines.map((d, i) => (
              <div className="card" key={d.title} data-reveal data-delay={i * 0.06}>
                <Tag>{String(i + 1).padStart(2, '0')}</Tag>
                <strong>{d.title}</strong>
                <p>{d.text}</p>
              </div>
            ))}
          </div>
          <div className="qualifs" data-reveal>
            {QUALIFS.map((q) => (
              <div key={q.key}>
                <strong>{q.title}</strong>
                <Tag>{q.org}</Tag>
                {q.link && (
                  <a href={q.link.href} target="_blank" rel="noreferrer">
                    {q.link.label} ↗
                  </a>
                )}
              </div>
            ))}
          </div>
          <p className="fine">
            Le Dr Delikan exerce l’omnipratique. L’implantologie, l’odontologie chirurgicale et la parodontologie sont des
            orientations de sa pratique, non des spécialités au sens du Code de la santé publique.
          </p>
        </Split>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------------------------------------ */

const Table = ({ title, note, rows }) => (
  <div className="fees__table" data-reveal>
    <strong>{title}</strong>
    <Tag>{note}</Tag>
    <dl>
      {rows.map((r) => (
        <div key={r.acte}>
          <dt>{r.acte}</dt>
          <dd>
            <Todo value={r.prix}>tarif</Todo>
          </dd>
        </div>
      ))}
    </dl>
  </div>
)

export function Contact({ page }) {
  const [today, setToday] = useState(-1)
  useEffect(() => setToday((new Date().getDay() + 6) % 7), [])
  return (
    <>
      <PageHead page={page}>
        <Toc items={[['infos', 'Nous trouver'], ['honoraires', 'Honoraires'], ['faq', 'Questions fréquentes']]} />
      </PageHead>

      <section className="contact2" id="infos">
        <Split aside={<Tag dot>Nous trouver</Tag>}>
          <div className="contact2__grid">
            <div className="contact2__col" data-reveal>
              <Tag paren>Rendez-vous</Tag>
              <p>Réservez en ligne, ou appelez le secrétariat. Les consultations se font uniquement sur rendez-vous.</p>
              <div className="contact2__btns">
                <BookBtn />
                <Btn href={CABINET.phoneHref} variant="line">
                  {CABINET.phone}
                </Btn>
              </div>
              <p className="contact2__urgence">
                <strong>Urgence dentaire ?</strong> Appelez le cabinet aux heures d’ouverture. En dehors, composez le{' '}
                <a href="tel:15">15</a>.
              </p>
            </div>
            <div className="contact2__col" data-reveal data-delay="0.1">
              <Tag paren>Horaires</Tag>
              <ul className="hours">
                {HOURS.map((h, i) => (
                  <li key={h.day} className={i === today ? 'is-today' : ''}>
                    <span>
                      {h.day}
                      {i === today && <em> · aujourd’hui</em>}
                    </span>
                    <span>{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="contact2__map" data-reveal data-delay="0.2">
              <MapConsent />
              <a href={CABINET.maps} target="_blank" rel="noreferrer">
                {CABINET.street}, {CABINET.city} · Itinéraire ↗
              </a>
            </div>
          </div>
        </Split>
      </section>

      <section className="fees" id="honoraires" data-tone="dark">
        <Split aside={<Tag dot>Honoraires</Tag>}>
          <h2 className="display display--m" data-lines>
            Des tarifs <em>annoncés à l’avance.</em>
          </h2>
          <p className="fees__intro" data-reveal>
            <strong>{LEGAL.convention}</strong> Les soins courants sont facturés au tarif de la convention nationale. Les
            prothèses, les implants et le blanchiment sont à honoraires libres et font toujours l’objet d’un devis écrit,
            remis avant le traitement.
          </p>
          <div className="fees__grid">
            <Table title="Soins remboursés par l’Assurance Maladie" note="Tarifs conventionnels, sans dépassement" rows={HONORAIRES.conventionnes} />
            <Table title="Prothèses, implants et esthétique" note="Honoraires libres, le devis fait foi" rows={HONORAIRES.libres} />
          </div>
          <div className="fees__infos">
            <div data-reveal>
              <Tag paren>Modes de paiement</Tag>
              <p>
                <Todo value={HONORAIRES.paiements?.join(', ')}>modes de paiement acceptés</Todo>
                {HONORAIRES.paiements && '.'} Aucun mode de paiement particulier ne peut vous être imposé.
              </p>
            </div>
            <div data-reveal data-delay="0.08">
              <Tag paren>Accès aux soins pour tous</Tag>
              <p>
                Le cabinet reçoit toute personne, sans discrimination. Les bénéficiaires de la Complémentaire santé
                solidaire (CSS) et de l’Aide médicale de l’État (AME) bénéficient de la dispense d’avance de frais et des
                tarifs prévus par la réglementation.
              </p>
            </div>
            <div data-reveal data-delay="0.16">
              <Tag paren>Pour en savoir plus</Tag>
              <p>
                Tarifs de référence et remboursements sur l’
                <a href="https://annuairesante.ameli.fr/" target="_blank" rel="noreferrer">
                  annuaire santé d’ameli.fr ↗
                </a>
                . Le cabinet répond à toute question sur le coût d’un traitement.
              </p>
            </div>
          </div>
        </Split>
      </section>

      <section className="faqs" id="faq">
        <Split aside={<Tag dot>Questions fréquentes</Tag>}>
          <h2 className="display display--m" data-lines>
            Vos questions, <em>nos réponses.</em>
          </h2>
          <Faq items={FAQ} />
        </Split>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------------------------------------ */

export function Legal({ page }) {
  return (
    <>
      <PageHead page={page} />
      <div className="legal2">
        {page.id === 'mentions-legales' ? <Mentions /> : page.id === 'cgu' ? <Cgu /> : <Confidentialite />}
      </div>
    </>
  )
}

/* ------------------------------------------------------------------------------------------------ */

// Page introuvable : on propose les pages du site plutôt qu'une impasse.
export function NotFound({ page }) {
  return (
    <>
      <PageHead page={page}>
        <Toc404 />
      </PageHead>
    </>
  )
}

function Toc404() {
  const pages = [
    ['accueil', 'Accueil'],
    ['cabinet', 'Le cabinet'],
    ['soins', 'Les soins'],
    ['implantologie', 'Implantologie'],
    ['docteur', 'Dr Delikan'],
    ['contact', 'Contact & accès'],
  ]
  return (
    <nav className="toc2" aria-label="Pages du site" data-reveal>
      {pages.map(([id, label], i) => (
        <a key={id} {...linkProps(id)}>
          <span>{String(i + 1).padStart(2, '0')}</span>
          {label}
          <i aria-hidden>→</i>
        </a>
      ))}
    </nav>
  )
}
