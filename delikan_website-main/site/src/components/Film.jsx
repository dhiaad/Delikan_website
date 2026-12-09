import { useEffect, useRef, useState } from 'react'
import { sectionIndex } from '../data'
import { Heading, Label, Fade } from './Heading'

const PARTS = [
  {
    n: '01',
    title: 'L’implant',
    text: 'Une racine artificielle en titane, posée dans l’os de la mâchoire. L’os se lie directement à sa surface : c’est l’ostéo-intégration, décrite par le Pr Brånemark.',
  },
  {
    n: '02',
    title: 'Le pilier',
    text: 'La pièce intermédiaire, vissée dans l’implant. Elle traverse la gencive et sert de support à la dent.',
  },
  {
    n: '03',
    title: 'La couronne',
    text: 'La partie visible, en céramique, façonnée pour reprendre la forme et la teinte de vos dents.',
  },
]

const REDUCED = '(prefers-reduced-motion: reduce)'

// Film « de la racine à la dent » : il se lance seul (sans le son) quand il arrive à l'écran, une seule fois,
// et s'arrête sur l'implant couronné. Bouton pause / revoir ; rien ne se lance si les animations sont réduites.
export default function Film() {
  const video = useRef(null)
  const bar = useRef(null)
  const [state, setState] = useState('idle') // idle | playing | paused | ended
  const reduced = typeof window !== 'undefined' && window.matchMedia(REDUCED).matches

  useEffect(() => {
    const v = video.current
    if (!v || reduced) return
    let started = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          started = true
          v.play().catch(() => {})
        } else if (!e.isIntersecting && !v.paused) {
          v.pause()
        }
      },
      { threshold: 0.55 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [reduced])

  // Barre de progression dorée, suivie image par image pendant la lecture.
  useEffect(() => {
    if (state !== 'playing') return
    let raf
    const tick = () => {
      const v = video.current
      if (v && bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [state])

  const toggle = () => {
    const v = video.current
    if (state === 'playing') v.pause()
    else {
      if (state === 'ended' || v.ended) v.currentTime = 0
      v.play().catch(() => {})
    }
  }

  const label = { playing: 'Mettre en pause', paused: 'Reprendre', ended: 'Revoir le film', idle: 'Lire le film' }[state]

  return (
    <section className="film" id="film" data-theme="dark">
      <div className="container film__grid">
        <div className="film__text">
          <Label index={sectionIndex('film')} light>
            De la racine à la dent
          </Label>
          <Heading className="h2 h2--xl">
            Un implant, <em>trois pièces.</em>
          </Heading>
          <Fade>
            <p className="lead film__lead">
              L’implant remplace la racine de la dent. Une fois solidement intégré à l’os, il reçoit un pilier, puis la
              couronne qui reforme la dent.
            </p>
          </Fade>
          <Fade as="ol" delay={0.3} className="film__parts">
            {PARTS.map((p) => (
              <li key={p.n}>
                <span className="film__n">{p.n}</span>
                <div>
                  <strong>{p.title}</strong>
                  <p>{p.text}</p>
                </div>
              </li>
            ))}
          </Fade>
        </div>

        <figure className="film__media">
          <div className="film__frame">
            <video
              ref={video}
              muted
              playsInline
              preload="metadata"
              poster={reduced ? '/media/film-implant-fin.webp' : '/media/film-implant-debut.webp'}
              aria-describedby="film-description"
              onPlay={() => setState('playing')}
              onPause={(e) => setState(e.currentTarget.ended ? 'ended' : 'paused')}
              onEnded={() => {
                setState('ended')
                if (bar.current) bar.current.style.transform = 'scaleX(1)'
              }}
            >
              <source src="/media/film-implant-720.mp4" type="video/mp4" media="(max-width: 700px)" />
              <source src="/media/film-implant.mp4" type="video/mp4" />
            </video>
            <span className="film__progress" aria-hidden>
              <span ref={bar} />
            </span>
            <button type="button" className={`film__toggle is-${state}`} onClick={toggle} aria-label={label}>
              <span className="film__icon" aria-hidden />
            </button>
          </div>
          <figcaption>
            <span id="film-description" className="sr-only">
              Animation sans son : un visage souriant, puis une radiographie de la mâchoire laisse apparaître un implant.
              L’implant en titane reçoit son pilier doré, puis la couronne en céramique vient se poser dessus.
            </span>
            Images de synthèse, à visée d’illustration.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
