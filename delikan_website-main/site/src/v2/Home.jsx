import { useEffect, useState } from 'react'
import { CABINET, DOCTOR, FAQ, HOURS, SOINS } from '../data'
import { linkProps } from '../router'
import Picture from '../components/Picture'
import { Seal } from '../components/Logo'
import { BookBtn, Btn, GpsList, Pop, Split, Tag, WeekHours } from './ui'
import { BigList, Faq, Grow, Journey, More, Quotes } from './scenes'
import { GrowFilm } from './media'

const JOURNEY = [
  {
    title: 'Vous prenez rendez-vous',
    text: 'En ligne sur Doctolib, à toute heure, ou par téléphone auprès du secrétariat. Pour une urgence, appelez directement le cabinet.',
    img: 'accueil',
    alt: 'L’accueil du cabinet',
  },
  {
    title: 'Un premier bilan complet',
    text: 'Examen, écoute de vos attentes et, si besoin, radio 3D au cabinet : on mesure précisément la situation avant de proposer quoi que ce soit.',
    img: 'hero',
    alt: 'Le Dr Delikan explique une radiographie panoramique à un patient',
  },
  {
    title: 'Un plan clair, un devis écrit',
    text: 'Les options vous sont expliquées simplement, avec leurs avantages, leurs limites et leur coût. La décision vous appartient.',
    img: 'radio',
    alt: 'La radio 3D du cabinet',
  },
  {
    title: 'Les soins, puis le suivi',
    text: 'Chaque étape est réalisée au cabinet par le Dr Delikan, chirurgie comprise. Des contrôles réguliers font durer le résultat.',
    img: 'soins-2',
    alt: 'La salle de soins',
    link: linkProps('implantologie'),
    linkLabel: 'En savoir plus',
  },
]

export default function Home() {
  const [today, setToday] = useState(null)
  useEffect(() => setToday(HOURS[(new Date().getDay() + 6) % 7]), [])

  return (
    <>
      {/* 1. Premier écran : colonne d'introduction à gauche, très grand titre à droite, puis la photo. */}
      <section className="hero2" id="top">
        <Split
          aside={
            <div className="hero2__aside">
              <p className="hero2__intro" data-reveal>
                Cabinet dentaire à Saint-Estève. Le {CABINET.doctor} vous reçoit pour vos implants, vos chirurgies et
                les soins de toute la famille, avec le temps d’expliquer chaque étape.
              </p>
              <div data-reveal data-delay="0.15">
                <BookBtn />
              </div>
              <Tag paren className="hero2__note">
                Implantologie &amp; chirurgie dentaire
              </Tag>
            </div>
          }
        >
          <h1 className="display hero2__title" data-lines>
            Des soins précis, <em>expliqués</em> pas à pas.
          </h1>
          <div className="hero2__media">
            <div className="hero2__frame">
              <div data-parallax className="hero2__parallax">
                <Picture
                  name="hero"
                  alt="Le Dr Delikan explique une radiographie panoramique à un patient"
                  eager
                  sizes="(min-width: 900px) 75vw, 100vw"
                />
              </div>
            </div>
            <div className="hero2__cards">
              <div className="chip" data-reveal data-delay="0.3">
                <span className="chip__icon">
                  <Seal compact />
                </span>
                <span>
                  <strong>4 diplômes universitaires en implantologie et parodontologie</strong>
                  <Tag>Formation · 2003 – 2023</Tag>
                </span>
              </div>
              <div className="chip" data-reveal data-delay="0.45">
                <span className="chip__icon chip__icon--txt">3D</span>
                <span>
                  <strong>Radio 3D et empreinte numérique, sur place</strong>
                  <Tag>Équipement · cabinet</Tag>
                </span>
              </div>
            </div>
          </div>
        </Split>
      </section>

      {/* 2. Infos pratiques, en grille (comme la grille de logos du site de référence). */}
      <section className="infos2">
        <Split aside={<Tag dot>Infos pratiques</Tag>} sticky={false}>
          <div className="infos2__grid">
            <div data-reveal>
              <Pop
                label="Choisir une application d’itinéraire"
                trigger={
                  <>
                    <strong>{CABINET.street}</strong>
                    <Tag>{CABINET.city} · Itinéraire ↓</Tag>
                  </>
                }
              >
                <Tag>Ouvrir l’itinéraire avec</Tag>
                <GpsList />
              </Pop>
            </div>
            <div data-reveal data-delay="0.08">
              <Pop
                label="Horaires de la semaine"
                trigger={
                  <>
                    <strong>{today ? today.time : '8h30 – 13h00'}</strong>
                    <Tag>Aujourd’hui{today ? ` · ${today.day}` : ''} · Semaine ↓</Tag>
                  </>
                }
              >
                <Tag>Horaires d’ouverture</Tag>
                <WeekHours />
              </Pop>
            </div>
            <a href={CABINET.phoneHref} data-reveal data-delay="0.16">
              <strong>{CABINET.phone}</strong>
              <Tag>Secrétariat</Tag>
            </a>
            <a href={CABINET.doctolib} target="_blank" rel="noreferrer" data-reveal data-delay="0.24">
              <strong>Doctolib</strong>
              <Tag>Rendez-vous en ligne ↗</Tag>
            </a>
          </div>
        </Split>
      </section>

      {/* 3. Manifeste : le texte s'allume mot à mot. */}
      <section className="statement" data-tone="dark">
        <Split aside={<Tag paren>Notre approche</Tag>}>
          <p className="statement__text" data-words>
            Un soin réussi commence bien avant le fauteuil. Par un examen complet, un plan clair, et le temps de répondre
            à chacune de vos questions.
          </p>
          <p className="statement__text statement__text--soft" data-words>
            Ici, on explique avant d’agir, on propose plusieurs options quand elles existent, et rien n’est décidé à
            votre place.
          </p>
        </Split>
      </section>

      {/* 4. De la racine à la dent : le film s'ouvre jusqu'à remplir l'écran. */}
      <Grow
        left="De la racine"
        right="à la dent"
        media={<GrowFilm />}
      >
        <p>
          L’implant remplace la racine, le pilier traverse la gencive, la couronne reforme la dent. Le traitement est
          réalisé au cabinet, du bilan en 3D jusqu’au suivi.
        </p>
        <Btn variant="light" {...linkProps('implantologie')}>
          En savoir plus
        </Btn>
      </Grow>

      {/* 5. Les soins, en grande liste qui s'allume au passage. */}
      <section className="services">
        <Split aside={<Tag dot>Ce que nous soignons</Tag>}>
          <BigList items={SOINS.map((s) => ({ title: s.title, tag: s.tag, link: linkProps('soins') }))} />
          <More page="soins" n={String(SOINS.length).padStart(2, '0')}>
            Voir tous les soins
          </More>
        </Split>
      </section>

      {/* 6. Le parcours du patient. */}
      <section className="parcours" data-tone="dark">
        <h2 className="condensed parcours__title" data-lines>
          Votre parcours
        </h2>
        <Journey steps={JOURNEY} thread />
      </section>

      {/* 7. Le praticien : portrait collant à gauche, chiffres à droite. */}
      <section className="praticien">
        <Split
          aside={
            <div className="praticien__photo">
              <Picture name="portrait" alt={`Portrait du ${CABINET.doctor}`} sizes="(min-width: 900px) 24vw, 80vw" />
            </div>
          }
        >
          <Tag dot>Le praticien</Tag>
          <h2 className="display display--m" data-lines>
            {CABINET.doctor}, <em>chirurgien-dentiste.</em>
          </h2>
          <p className="praticien__intro" data-words>
            {DOCTOR.intro}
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
          <More page="docteur">Parcours et formation</More>
        </Split>
      </section>

      {/* 8. Questions fréquentes. */}
      <section className="faqs" id="faq-accueil">
        <Split
          aside={
            <div className="faqs__aside">
              <div className="faqs__thumb">
                <Picture name="accueil" alt="La secrétaire du cabinet au téléphone" sizes="(min-width: 900px) 320px, 90vw" />
              </div>
              <p>Une autre question ? Le secrétariat vous répond.</p>
              <Btn href={CABINET.phoneHref} variant="dark">
                Appeler le cabinet
              </Btn>
            </div>
          }
        >
          <Tag dot>Questions fréquentes</Tag>
          <h2 className="display display--m" data-lines>
            Ce qu’on nous demande <em>souvent.</em>
          </h2>
          <Faq items={FAQ.slice(0, 6)} />
          <More page="contact" section="faq">
            Toutes les questions
          </More>
        </Split>
      </section>
    </>
  )
}
