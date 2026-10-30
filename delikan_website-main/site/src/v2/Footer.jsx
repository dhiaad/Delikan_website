import { useEffect, useState } from 'react'
import { CABINET, HOURS, NAV_PAGES } from '../data'
import { linkProps } from '../router'
import { scrollToId } from '../smoothScroll'
import Picture from '../components/Picture'
import { BookBtn, Btn, GpsList, Pop, Tag, WeekHours } from './ui'

// Heure de Saint-Estève, comme l'horloge de studio du site de référence.
function useClock() {
  const [now, setNow] = useState(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

// Météo de Saint-Estève (Open-Meteo : service ouvert, sans clé ni cookie), rafraîchie toutes les 30 minutes.
const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=42.713&longitude=2.843&current=temperature_2m,weather_code,is_day&timezone=Europe%2FParis'

function sky(code, day) {
  if (code === 0) return day ? 'ensoleillé' : 'ciel clair'
  if (code <= 2) return 'éclaircies'
  if (code === 3) return 'couvert'
  if (code <= 48) return 'brouillard'
  if (code <= 57) return 'bruine'
  if (code <= 67) return 'pluie'
  if (code <= 77) return 'neige'
  if (code <= 82) return 'averses'
  if (code <= 86) return 'averses de neige'
  return 'orage'
}

function useWeather() {
  const [w, setW] = useState(null)
  useEffect(() => {
    let alive = true
    const load = () =>
      fetch(WEATHER_URL)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const c = d?.current
          if (alive && c) setW(`${Math.round(c.temperature_2m)} °C, ${sky(c.weather_code, c.is_day)}`)
        })
        .catch(() => {})
    load()
    const t = setInterval(load, 30 * 60 * 1000)
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [])
  return w
}

// Grand appel final sur photo, puis pied de page : navigation en grands caractères, coordonnées, mentions.
export default function Footer() {
  const now = useClock()
  const weather = useWeather()
  const fmt = (o) => (now ? now.toLocaleString('fr-FR', { timeZone: 'Europe/Paris', ...o }) : '')
  const today = now ? HOURS[(now.getDay() + 6) % 7] : null

  return (
    <>
      <section className="cta" data-tone="dark">
        <div className="cta__photo" aria-hidden>
          <Picture name="hero" alt="" sizes="100vw" imgClassName="cta__img" />
        </div>
        <div className="cta__inner">
          <h2 className="cta__title" data-lines>
            Prenons le temps
            <br />
            <span>→ d’en parler.</span>
          </h2>
          <div className="cta__actions" data-reveal>
            <BookBtn variant="light" />
            <Btn href={CABINET.phoneHref} variant="ghost" arrow="↗">
              {CABINET.phone}
            </Btn>
          </div>
          <p className="cta__note" data-reveal>
            Consultations uniquement sur rendez-vous · Urgence le soir et le week-end : 15
          </p>
        </div>
      </section>

      <footer className="foot" data-tone="dark">
        <div className="foot__grid">
          <nav className="foot__nav" aria-label="Pages du site">
            <Tag dot>Navigation</Tag>
            <a {...linkProps('accueil')}>Accueil</a>
            {NAV_PAGES.filter((p) => p.bar).map((p) => (
              <a key={p.id} {...linkProps(p.id)}>
                {p.label}
              </a>
            ))}
            <a href={CABINET.doctolib} target="_blank" rel="noreferrer">
              Prendre rendez-vous ↗
            </a>
          </nav>

          <div className="foot__details">
            <div>
              <Tag paren>Cabinet</Tag>
              <p>
                {CABINET.doctor}
                <br />
                Chirurgien-dentiste
                <br />
                RPPS {CABINET.rpps}
              </p>
            </div>
            <div>
              <Tag paren>Adresse</Tag>
              <Pop
                className="pop--up"
                label="Choisir une application d’itinéraire"
                trigger={
                  <p>
                    {CABINET.street}
                    <br />
                    {CABINET.city} · Itinéraire ↓
                  </p>
                }
              >
                <Tag>Ouvrir l’itinéraire avec</Tag>
                <GpsList />
              </Pop>
            </div>
            <div>
              <Tag paren>Contact</Tag>
              <p>
                <a href={CABINET.phoneHref}>{CABINET.phone}</a>
              </p>
              <Pop
                className="pop--up"
                label="Horaires de la semaine"
                trigger={
                  <p>
                    Du lundi au vendredi, {HOURS[0].time}
                    <br />
                    Horaires de la semaine ↓
                  </p>
                }
              >
                <Tag>Horaires d’ouverture</Tag>
                <WeekHours />
              </Pop>
            </div>
            <div>
              <Tag paren>Liens</Tag>
              <p>
                <a href={CABINET.doctolib} target="_blank" rel="noreferrer">
                  Doctolib ↗
                </a>
                <br />
                <a href={CABINET.annuaire} target="_blank" rel="noreferrer">
                  Annuaire santé.fr ↗
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Mention ordinale : orientations déclarées à l'Ordre (omnipratique, odontologie chirurgicale), qui n'est pas une spécialité. */}
        <div className="foot__ordre">
          <p>
            {CABINET.doctor}, chirurgien-dentiste omnipraticien (orientations déclarées : omnipratique, odontologie chirurgicale), inscrit à l’Ordre
            national des chirurgiens-dentistes · RPPS {CABINET.rpps}. Non spécialiste qualifié.{' '}
            <a {...linkProps('mentions-legales', 'ordre')}>Voir l’encart ordinal</a>
          </p>
        </div>

        <div className="foot__bottom">
          <span className="foot__clock">
            Saint-Estève {fmt({ hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            {weather && ` · ${weather}`}
            <br />
            {fmt({ weekday: 'long', day: 'numeric', month: 'long' })}
            {today && ` · ${today.time === 'Fermé' ? 'cabinet fermé' : today.time}`}
          </span>
          <nav className="foot__legal" aria-label="Informations légales">
            <a {...linkProps('mentions-legales')}>Mentions légales</a>
            <a {...linkProps('confidentialite')}>Confidentialité (RGPD)</a>
            <a {...linkProps('cgu')}>CGU</a>
            <button type="button" className="foot__cookies" onClick={() => window.dispatchEvent(new Event('consent:open'))}>
              Cookies
            </button>
          </nav>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              scrollToId('top')
            }}
          >
            Haut de page ↑
          </a>
          <span>© {now ? now.getFullYear() : ''} Cabinet Delikan</span>
        </div>

        <div className="foot__word" aria-hidden>
          Delikan
        </div>
      </footer>
    </>
  )
}
