import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { MQ, scrollToNow } from '../smoothScroll'
import { linkProps } from '../router'
import { DOCTOR } from '../data'
import Picture from '../components/Picture'
import { Tag } from './ui'

// Scène « grand titre et média qui s'ouvre », pilotée par le défilement :
//   1. deux mots encadrent une petite fenêtre, qui s'agrandit jusqu'à remplir l'écran ;
//   2. la scène reste épinglée et le défilement fait avancer le film image par image (« grow:progress ») ;
//   3. à la dernière image (« grow:done »), la scène est libérée : elle redevient un bloc ordinaire, sans épinglage,
//      sur lequel on remonte comme sur une photo (la position de lecture est conservée, sans saut).
export function Grow({ left, right, media, children }) {
  const root = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const el = root.current
        const open = gsap
          .timeline({ paused: true, defaults: { ease: 'none' } })
          .fromTo('.grow__media', { clipPath: 'inset(37% 41% 37% 41% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1 })
          .fromTo('.grow__word--l', { xPercent: 0 }, { xPercent: -120, opacity: 0, duration: 0.8 }, 0)
          .fromTo('.grow__word--r', { xPercent: 0 }, { xPercent: 120, opacity: 0, duration: 0.8 }, 0)
        const end = gsap
          .timeline({ paused: true })
          .fromTo('.grow__shade', { opacity: 0 }, { opacity: 1, duration: 1, ease: 'none' })
          .fromTo('.grow__text', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, 0)
        const send = (name, detail) => el.dispatchEvent(new CustomEvent(name, { detail }))
        let done = false

        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: () => `+=${window.innerHeight * 4.5}`,
          pin: true,
          onUpdate: (self) => {
            if (done) return
            const p = self.progress
            open.progress(Math.min(1, p / 0.16))
            end.progress(Math.max(0, (p - 0.9) / 0.1))
            send('grow:progress', Math.min(1, Math.max(0, (p - 0.08) / 0.84)))
            if (p >= 0.995) {
              done = true
              open.progress(1)
              end.progress(1)
              send('grow:done')
              // Libération : on retire l'épinglage et on recale le défilement pour que rien ne bouge à l'écran.
              requestAnimationFrame(() => {
                const len = st.end - st.start
                const y = window.scrollY
                const target = y > st.end ? y - len : st.start
                st.kill()
                scrollToNow(target)
                ScrollTrigger.refresh()
              })
            }
          },
        })
      })
    },
    { scope: root },
  )

  return (
    <section className="grow" data-tone="dark" ref={root}>
      <div className="grow__media">{media}</div>
      <div className="grow__shade" aria-hidden />
      <h2 className="grow__title">
        <span className="grow__word grow__word--l">{left}</span>
        <span className="grow__gap" aria-hidden />
        <span className="grow__word grow__word--r">{right}</span>
      </h2>
      <div className="grow__text">{children}</div>
    </section>
  )
}

// Grande liste : chaque ligne s'allume quand elle passe au centre de l'écran.
export function BigList({ items, tone = 'light' }) {
  const root = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        root.current.classList.add('is-armed')
        gsap.utils.toArray('.biglist__item').forEach((el) => {
          gsap.timeline({
            scrollTrigger: { trigger: el, start: 'top 58%', end: 'bottom 42%', toggleClass: 'is-on' },
          })
        })
        return () => root.current?.classList.remove('is-armed')
      })
    },
    { scope: root },
  )
  return (
    <ol className={`biglist biglist--${tone}`} ref={root}>
      {items.map((it, i) => (
        <li className="biglist__item" key={it.title}>
          <a {...(it.link || {})}>
            <span className="biglist__n">{String(i + 1).padStart(2, '0')}</span>
            <span className="biglist__title">{it.title}</span>
            {it.tag && <span className="biglist__tag">{it.tag}</span>}
            <span className="biglist__go" aria-hidden>
              →
            </span>
          </a>
        </li>
      ))}
    </ol>
  )
}

// Fil doré du parcours : il se dessine au fil du défilement, s'allume à chaque étape, et se termine en un petit
// sourire. Discret (trait fin, or du sceau), il suit la progression de la lecture.
function Thread() {
  const svg = useRef(null)
  const [geo, setGeo] = useState(null)

  // Positions des étapes, mesurées dans le bloc parent (et recalculées si la mise en page change).
  useLayoutEffect(() => {
    const el = svg.current.parentElement
    const measure = () => {
      const box = el.getBoundingClientRect()
      const ys = [...el.querySelectorAll('.journey__n')].map((n) => {
        const r = n.getBoundingClientRect()
        return r.top - box.top + r.height / 2
      })
      // Seulement si quelque chose a bougé (évite de recréer l'animation pour rien).
      setGeo((g) => (g && g.h === box.height && g.ys.every((y, i) => Math.abs(y - ys[i]) < 1) ? g : { h: box.height, ys }))
    }
    measure()
    // La mise en page finale arrive après les polices, les images et l'épinglage du film : on remesure à chaque
    // recalcul de ScrollTrigger et quand la taille du bloc change.
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    ScrollTrigger.addEventListener('refresh', measure)
    window.addEventListener('load', measure)
    return () => {
      ro.disconnect()
      ScrollTrigger.removeEventListener('refresh', measure)
      window.removeEventListener('load', measure)
    }
  }, [])

  useGSAP(
    () => {
      if (!geo) return
      const path = svg.current.querySelector('.thread__line')
      const len = path.getTotalLength()
      const span = geo.ys[geo.ys.length - 1] - geo.ys[0]
      const stops = geo.ys.map((y) => (y - geo.ys[0]) / len)
      const dots = [...svg.current.querySelectorAll('.thread__dot')]
      const eyes = svg.current.querySelectorAll('.thread__eye')
      const head = svg.current.querySelector('.thread__head')
      const paint = (p) => {
        path.style.strokeDashoffset = String(len * (1 - p))
        dots.forEach((d, i) => d.classList.toggle('is-on', p >= stops[i] - 0.002))
        const smile = Math.max(0, (p * len - span) / (len - span))
        eyes.forEach((e) => (e.style.opacity = String(Math.min(1, smile * 1.6))))
        const pt = path.getPointAtLength(len * p)
        head.setAttribute('cx', pt.x)
        head.setAttribute('cy', pt.y)
        head.style.opacity = p > 0.001 && p < 0.999 ? '1' : '0'
      }
      path.style.strokeDasharray = String(len)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        paint(0)
        ScrollTrigger.create({
          trigger: svg.current.parentElement,
          start: 'top 62%',
          end: 'bottom 72%',
          onUpdate: (self) => paint(self.progress),
        })
      })
      mm.add(MQ.reduce, () => paint(1))
    },
    { dependencies: [geo], revertOnUpdate: true },
  )

  if (!geo) return <svg className="thread" ref={svg} width="0" height="0" aria-hidden />
  const x = 5
  const y0 = geo.ys[0]
  const yl = geo.ys[geo.ys.length - 1]
  const ye = Math.min(geo.h - 44, yl + 120)
  // Trait vertical d'une étape à l'autre, puis le sourire : la ligne glisse dans un arc qui remonte.
  const d = `M ${x} ${y0} L ${x} ${ye - 10} Q ${x} ${ye + 26} ${x + 34} ${ye + 26} Q ${x + 66} ${ye + 26} ${x + 70} ${ye - 6}`
  return (
    <svg className="thread" ref={svg} width="90" height={geo.h} aria-hidden>
      <path className="thread__track" d={d} />
      <path className="thread__line" d={d} />
      {geo.ys.map((y) => (
        <circle key={y} className="thread__dot" cx={x} cy={y} r="4.5" />
      ))}
      <circle className="thread__eye" cx={x + 22} cy={ye - 14} r="2.4" />
      <circle className="thread__eye" cx={x + 52} cy={ye - 14} r="2.4" />
      <circle className="thread__head" r="3" />
    </svg>
  )
}

// Parcours en étapes : numéro mono, titre, texte, et une image qui se dévoile. Option : le fil doré.
export function Journey({ steps, thread = false }) {
  return (
    <div className={thread ? 'journey--thread' : undefined}>
      {thread && <Thread />}
      <ol className="journey">
        {steps.map((s, i) => (
          <li className="journey__step" key={s.title}>
            <span className="journey__n">Étape — {String(i + 1).padStart(2, '0')}</span>
            <div className="journey__body" data-reveal>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              {s.link && (
                <a className="journey__link" {...s.link}>
                  {s.linkLabel || 'En savoir plus'} ↗
                </a>
              )}
            </div>
            {s.img && (
              <div className="journey__img">
                <div data-parallax>
                  <Picture name={s.img} alt={s.alt || ''} sizes="(min-width: 900px) 30vw, 90vw" />
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

// Questions fréquentes : chaque question se déplie sans bousculer les autres.
export function Faq({ items }) {
  const [open, setOpen] = useState(() => new Set())
  const toggle = (i) =>
    setOpen((s) => {
      const n = new Set(s)
      n.has(i) ? n.delete(i) : n.add(i)
      return n
    })
  return (
    <div className="faq2">
      {items.map((f, i) => {
        const on = open.has(i)
        return (
          <div className={`faq2__item ${on ? 'is-open' : ''}`} key={f.q}>
            <h3>
              <button type="button" aria-expanded={on} aria-controls={`faq2-${i}`} onClick={() => toggle(i)}>
                <span>{f.q}</span>
                <i aria-hidden />
              </button>
            </h3>
            <div className="faq2__panel" id={`faq2-${i}`} inert={!on}>
              <div>
                <p>{f.a}</p>
                {f.source && (
                  <a href={f.source} target="_blank" rel="noreferrer">
                    Source : Howe et al., Journal of Dentistry, 2019 ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// Lien de bas de section vers une autre page (« Voir tous les soins (→) »).
export function More({ page, section, n, children }) {
  return (
    <a className="more" {...linkProps(page, section)} data-reveal>
      <span className="more__n">{n}</span>
      <span className="more__label">{children}</span>
      <span className="more__go" aria-hidden>
        (→)
      </span>
    </a>
  )
}

// Les mots du Dr Delikan : les citations alternent toutes les 7 secondes (pause au survol ou au clavier,
// et aucune alternance automatique si les animations sont réduites).
export function Quotes() {
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  const n = DOCTOR.citations.length
  useEffect(() => {
    if (hold || n < 2 || window.matchMedia(MQ.reduce).matches) return
    const t = setTimeout(() => setI((k) => (k + 1) % n), 7000)
    return () => clearTimeout(t)
  }, [i, hold, n])
  return (
    <figure
      className="quotes"
      data-reveal
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <div className="quotes__stage" aria-live="polite">
        {DOCTOR.citations.map((q, k) => (
          <blockquote key={q} className={k === i ? 'is-on' : ''} aria-hidden={k !== i}>
            « {q} »
          </blockquote>
        ))}
      </div>
      <figcaption>
        <Tag>Dr Ibrahim Delikan</Tag>
        <span className="quotes__nav">
          <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label="Citation précédente">
            ←
          </button>
          <span>
            {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
          </span>
          <button type="button" onClick={() => setI((i + 1) % n)} aria-label="Citation suivante">
            →
          </button>
        </span>
      </figcaption>
    </figure>
  )
}

export { Tag }
