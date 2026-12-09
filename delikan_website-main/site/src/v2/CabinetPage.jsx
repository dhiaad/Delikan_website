// Page « Le cabinet » : une galerie d'art moderne (murs clairs, spots, tirages sans cadre). Presque pas de texte.
// Les œuvres se découvrent de haut en bas, en quinconce ; chaque œuvre a son cartel (numéro, titre, une phrase),
// posé à côté d'elle sur ordinateur, dessous sur téléphone.
// Les photos, leurs cartels et leur taille sont dans data.js (CABINET_PAGE).
import { CABINET_PAGE as C } from '../data'
import Picture from '../components/Picture'
import { BookBtn } from './ui'

const pad = (n) => String(n).padStart(2, '0')

// Un duo sur deux est inversé (petite photo à gauche), pour varier l'accrochage sur le mur.
const inverse = (i) =>
  C.oeuvres[i].size === 'duo' && C.oeuvres.slice(0, i + 1).filter((o) => o.size === 'duo').length % 2 === 0

export default function Cabinet() {
  return (
    <section className="expo" id="top">
      {/* Le titre de l'exposition, peint sur le mur d'entrée. */}
      <header className="expo__intro">
        <h1 className="expo__title">{C.title}</h1>
        <span className="expo__rule" aria-hidden />
        <p className="expo__sub">{C.sub}</p>
      </header>

      {C.oeuvres.map((o, i) => (
        <figure
          key={o.img}
          className={`expo__oeuvre expo__oeuvre--${o.size} ${inverse(i) ? 'expo__oeuvre--inv' : ''}`}
          data-reveal
        >
          {/* « duo » : une grande photo et une seconde, plus petite, accrochée à côté. */}
          <div className="expo__photos">
            <div className="expo__photo">
              <Picture name={o.img} alt={o.alt} eager={i < 1} sizes="(min-width: 900px) 42vw, 90vw" />
            </div>
            {o.img2 && (
              <div className="expo__photo">
                <Picture name={o.img2} alt={o.alt2} sizes="(min-width: 900px) 20vw, 30vw" />
              </div>
            )}
          </div>
          <figcaption className="expo__cartel">
            <span className="expo__n">{pad(i + 1)}</span>
            <strong>{o.title}</strong>
            <span>{o.text}</span>
          </figcaption>
        </figure>
      ))}

      {/* Fin de la visite : l'invitation. */}
      <div className="expo__fin" data-reveal>
        <p className="expo__title">
          {C.fin[0]} <em>{C.fin[1]}</em>
        </p>
        <BookBtn />
      </div>
    </section>
  )
}
