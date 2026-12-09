import { CABINET, FAQ } from '../data'
import { linkProps } from '../router'
import Picture from '../components/Picture'
import { BookBtn, Btn, Split, Tag } from './ui'
import Infos from './Infos'
import { Faq, Grow, More } from './scenes'
import { GrowFilm } from './media'

export default function Home() {
  return (
    <>
      {/* 1. Premier écran : la photo en fond sur tout l'écran, le texte en clair par-dessus. */}
      <section className="hero2" id="top" data-tone="dark">
        <div className="hero2__bg">
          <div data-parallax className="hero2__parallax">
            <Picture
              name="hero"
              mobile="hero-mobile"
              alt="Le Dr Delikan explique une radiographie panoramique à un patient"
              eager
              sizes="100vw"
            />
          </div>
        </div>
        {/* Disposition reprise du site Qamar : grand titre en bas à gauche, texte et boutons en bas à droite. */}
        <div className="hero2__inner">
          <h1 className="display hero2__title" data-lines>
            Votre
            <br />
            cabinet dentaire
            <br />
            à <span className="hero2__accent">Saint-Estève.</span>
          </h1>
          <div className="hero2__side">
            <p className="hero2__intro">
              Le {CABINET.doctor} vous reçoit chaleureusement pour vos implants, vos chirurgies et les soins de toute la
              famille.
            </p>
            <div className="hero2__actions">
              <BookBtn variant="light" />
              <Btn variant="ghost" {...linkProps('cabinet')}>
                Découvrir le cabinet
              </Btn>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Infos pratiques : tout ce qu'il faut pour venir ou joindre le cabinet. */}
      <Infos />

      {/* 3. Le film de l'implant s'ouvre jusqu'à remplir l'écran. */}
      <Grow
        media={<GrowFilm />}
      >
        <p>
          L’implant remplace la racine, le pilier traverse la gencive, la couronne reforme la dent. Le traitement est
          réalisé au cabinet, du bilan en 3D jusqu’au suivi.
        </p>
        {/* Bouton doré, comme les boutons principaux du site, pour qu'on le voie à la fin du film. */}
        <Btn variant="gold" {...linkProps('implantologie')}>
          En savoir plus
        </Btn>
      </Grow>

      {/* 4. Questions fréquentes. */}
      <section className="faqs" id="faq-accueil">
        <Split
          aside={
            <div className="faqs__aside">
              <div className="faqs__thumb">
                <Picture name="accueil" alt="La secrétaire du cabinet au téléphone" sizes="(min-width: 900px) 320px, 90vw" />
              </div>
              <p>Une autre question ? Le secrétariat vous répond.</p>
              <Btn href={CABINET.phoneHref} variant="line">
                {CABINET.phone}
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
