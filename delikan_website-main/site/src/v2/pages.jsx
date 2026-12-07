import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  CABINET,
  DOCTOR,
  ENGAGEMENTS,
  ETAPES,
  FAQ,
  FOCUS,
  FORMATIONS,
  HOURS,
  QUALIFS,
  SOINS,
  GALERIE,
} from '../data'
import { linkProps, navigate } from '../router'
import { scrollToId } from '../smoothScroll'
import Picture from '../components/Picture'
import MapConsent from '../components/MapConsent'
import { Mentions, Confidentialite, Cgu } from '../components/Legal'
import { BookBtn, Btn, Split, Tag } from './ui'
import { Faq, Journey, Quotes } from './scenes'
import { Space } from './media'

// La dentition 3D (Three.js) n'est chargée que sur la page du cabinet, et seulement quand sa section approche :
// le premier écran s'affiche sans attendre ce module plus lourd.
const Denture3D = lazy(() => import('./Denture3D'))
const Implant3D = lazy(() => import('./Implant3D'))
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
      {/* Galerie : on entre directement dans le cabinet, une grande photo par pièce, le texte une fois à droite, une fois à gauche. */}
      <section className="galerie" id="top">
        <h1 className="sr-only">
          {page.title} {page.em}
        </h1>
        {GALERIE.map((g, i) => {
          const n = String(i + 1).padStart(2, '0')
          return (
            <article key={g.img} className={`galerie__item ${i % 2 ? 'galerie__item--flip' : ''}`}>
              {/* L'œuvre principale : cadre noir et passe-partout blanc. */}
              <figure className="galerie__frame galerie__frame--main" data-reveal>
                <div className="galerie__mat" data-frame>
                  <Picture name={g.img} alt={g.alt} eager={i === 0} sizes="(min-width: 900px) 40vw, 90vw" />
                </div>
              </figure>
              <div className="galerie__side">
                {/* La seconde photo de la pièce, plus petite, dans un cadre en chêne. */}
                {g.img2 && (
                  <figure className="galerie__frame galerie__frame--oak" data-reveal data-delay="0.15">
                    <div className="galerie__mat" data-frame>
                      <Picture name={g.img2} alt={g.alt2} sizes="(min-width: 900px) 22vw, 60vw" />
                    </div>
                  </figure>
                )}
                {/* Cartel d'exposition : petite plaque accrochée à côté des œuvres. */}
                <div className="galerie__cartel" data-reveal data-delay="0.25">
                  <span className="galerie__num" aria-hidden>
                    {n}
                  </span>
                  <div className="galerie__label">
                    <p className="galerie__meta">
                      N° {n} / {String(GALERIE.length).padStart(2, '0')} <span>—</span> {g.kind}
                    </p>
                    <h2 className="galerie__title">{g.title}</h2>
                    <p className="galerie__desc">{g.text}</p>
                    <p className="galerie__place">Cabinet Delikan, Saint-Estève</p>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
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
      {/* Pas de grand titre : l'explication à gauche reste fixe pendant qu'on fait défiler la liste des soins. */}
      <section className="soins2 soins2--page" id="top">
        <h1 className="sr-only">
          {page.title} {page.em}
        </h1>
        <Split
          aside={
            <div className="phead__aside">
              <Tag className="phead__crumbs">
                <a {...linkProps('accueil')}>Accueil</a> / {page.label}
              </Tag>
              <p>{page.lead}</p>
              <BookBtn />
              <Tag dot>{SOINS.length} domaines de soin</Tag>
            </div>
          }
        >
          <ol className="soins2__list" id="soins">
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
  const [part, setPart] = useState(-1) // pièce mise en avant dans le modèle 3D, au survol de sa description
  return (
    <>
      {/* Pas d'en-tête : la page commence directement par l'implant en trois pièces. */}
      <section className="film-sec film-sec--first" id="film" data-tone="dark">
        <h1 className="sr-only" id="top">
          {page.title} {page.em}
        </h1>
        <Split aside={<Tag dot>De la racine à la dent</Tag>}>
          <div className="film-sec__grid">
            <div>
              <h2 className="display display--m" data-lines>
                Un implant, <em>trois pièces.</em>
              </h2>
              <ol className="rows rows--tight">
                {PARTS.map(([t, x], i) => (
                  <li key={t} data-reveal onMouseEnter={() => setPart(i)} onMouseLeave={() => setPart(-1)}>
                    <span className="rows__n">{String(i + 1).padStart(2, '0')}</span>
                    <strong>{t}</strong>
                    <p>{x}</p>
                  </li>
                ))}
              </ol>
            </div>
            <figure className="implant-fig">
              <WhenNear>
                <Suspense fallback={null}>
                  <Implant3D active={part} />
                </Suspense>
              </WhenNear>
              <figcaption>
                <Tag>Tournez dans tous les sens · attrapez une pièce</Tag>
              </figcaption>
            </figure>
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
            Le Dr Delikan est omnipraticien : ses orientations déclarées à l’Ordre sont l’omnipratique (l’ensemble des
            disciplines) et l’odontologie chirurgicale. L’implantologie et la chirurgie occupent une large part de sa pratique ; ce ne sont pas des
            spécialités au sens du Code de la santé publique.
          </p>
        </Split>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------------------------------------ */

export function Contact({ page }) {
  const [today, setToday] = useState(-1)
  useEffect(() => setToday((new Date().getDay() + 6) % 7), [])
  return (
    <>
      <PageHead page={page}>
        <Toc items={[['infos', 'Nous trouver'], ['faq', 'Questions fréquentes']]} />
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

// Page introuvable : l'implant dérive dans l'espace, au-dessus de l'horizon d'une planète. Retour automatique à
// l'accueil au bout de 10 secondes (que l'on peut arrêter), et les pages du site juste en dessous.
const BACK_IN = 10

export function NotFound() {
  const [left, setLeft] = useState(BACK_IN)
  const [stay, setStay] = useState(false)
  const back = linkProps('accueil')

  useEffect(() => {
    if (stay) return
    if (left <= 0) {
      navigate('accueil')
      return
    }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [left, stay])

  return (
    <>
      <section className="lost" data-tone="dark" id="top">
        <Space active className="lost__space" />
        <div className="lost__planet" aria-hidden />
        <div className="lost__float" aria-hidden>
          <video className="lost__implant" src="/media/rotation.mp4" muted playsInline autoPlay loop />
        </div>
        <div className="lost__text">
          <p className="lost__oops">Oups !</p>
          <h1 className="lost__code">
            404<span className="sr-only"> : page introuvable</span>
          </h1>
          <p className="lost__lead">
            Cette page s’est perdue dans l’espace.{' '}
            {stay ? (
              'Vous pouvez revenir à l’accueil quand vous le souhaitez.'
            ) : (
              <>
                Retour à l’accueil dans <span className="lost__count">{left}</span> seconde{left > 1 ? 's' : ''}.
              </>
            )}
          </p>
          <div className="lost__actions">
            <Btn variant="ghost" {...back}>
              Retour à l’accueil
            </Btn>
            {!stay && (
              <button type="button" className="lost__stay" onClick={() => setStay(true)}>
                Rester sur cette page
              </button>
            )}
          </div>
        </div>
      </section>
      <section className="lost__toc">
        <Split aside={<Tag dot>Les pages du site</Tag>} sticky={false}>
          <Toc404 />
        </Split>
      </section>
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
