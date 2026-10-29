import { useEffect, useRef, useState } from 'react'

const REDUCED = '(prefers-reduced-motion: reduce)'
const isReduced = () => typeof window !== 'undefined' && window.matchMedia(REDUCED).matches

// Vidéo d'ambiance en boucle, sans le son, avec un bouton pause (contenu animé de plus de 5 s : WCAG 2.2.2).
// Elle ne tourne que lorsqu'elle est à l'écran, et reste figée si les animations sont réduites.
export function LoopVideo({ src, poster, className = '' }) {
  const ref = useRef(null)
  const [paused, setPaused] = useState(isReduced)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !paused) v.play().catch(() => {})
      else v.pause()
    })
    io.observe(v)
    return () => io.disconnect()
  }, [paused])

  return (
    <div className={`loopvid ${className}`}>
      <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden />
      <button
        type="button"
        className="loopvid__btn"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Lire l’animation' : 'Mettre l’animation en pause'}
      >
        {paused ? '▶' : '❚❚'}
      </button>
    </div>
  )
}

// Film « de la racine à la dent » : se lance une fois à l'arrivée à l'écran, s'arrête sur l'implant couronné.
export function FilmPlayer() {
  const video = useRef(null)
  const bar = useRef(null)
  const [state, setState] = useState('idle')
  const reduced = isReduced()

  useEffect(() => {
    const v = video.current
    if (!v || reduced) return
    let started = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          started = true
          v.play().catch(() => {})
        } else if (!e.isIntersecting && !v.paused) v.pause()
      },
      { threshold: 0.55 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [reduced])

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
    <figure className="film2">
      <div className="film2__frame">
        <video
          ref={video}
          muted
          playsInline
          preload="metadata"
          poster={reduced ? '/media/film-implant-fin.webp' : '/media/film-implant-debut.webp'}
          aria-describedby="film2-desc"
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
        <span className="film2__progress" aria-hidden>
          <span ref={bar} />
        </span>
        <button type="button" className="film2__toggle" onClick={toggle} aria-label={label}>
          {state === 'playing' ? '❚❚' : state === 'ended' ? '↺' : '▶'}
        </button>
      </div>
      <figcaption>
        <span id="film2-desc" className="sr-only">
          Animation sans son : un visage souriant, puis une radiographie de la mâchoire laisse apparaître un implant.
          L’implant en titane reçoit son pilier doré, puis la couronne en céramique vient se poser dessus.
        </span>
        (Images de synthèse, à visée d’illustration)
      </figcaption>
    </figure>
  )
}

// Film de l'accueil, dans la scène qui s'ouvre (Grow). Le défilement fait avancer (ou reculer) le film image par image ;
// à la dernière image, une rotation continue de l'implant prend le relais (vidéo bouclée sans couture, raccordée
// sur la fin du film). Si les animations sont réduites, le film se lance au bouton. Paysage sur ordinateur, vertical
// sur téléphone. Bouton pause pendant la rotation (WCAG 2.2.2).
const PORTRAIT = '(max-aspect-ratio: 4/5)'
export function GrowFilm() {
  const wrap = useRef(null)
  const film = useRef(null)
  const spin = useRef(null)
  const [phase, setPhase] = useState('scrub') // scrub | play | spin
  const [paused, setPaused] = useState(false)

  // Lecture au défilement : on vise un instant du film et on s'en rapproche en douceur à chaque image.
  useEffect(() => {
    const scene = wrap.current?.closest('.grow')
    const v = film.current
    if (!scene || !v) return
    let target = 0
    let shown = 0
    let raf = 0
    const tick = () => {
      raf = 0
      if (!v.duration) return
      shown += (target - shown) * 0.3
      if (Math.abs(target - shown) < 0.004) shown = target
      if (!v.seeking && Math.abs(v.currentTime - shown * v.duration) > 1 / 60) v.currentTime = shown * v.duration
      if (shown !== target) raf = requestAnimationFrame(tick)
    }
    const onProgress = (e) => {
      target = e.detail
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onDone = () => {
      cancelAnimationFrame(raf)
      if (v.duration) v.currentTime = v.duration
      setPhase('spin')
    }
    scene.addEventListener('grow:progress', onProgress)
    scene.addEventListener('grow:done', onDone)
    return () => {
      cancelAnimationFrame(raf)
      scene.removeEventListener('grow:progress', onProgress)
      scene.removeEventListener('grow:done', onDone)
    }
  }, [])

  useEffect(() => {
    if (phase === 'spin' && !paused) spin.current?.play().catch(() => {})
  }, [phase, paused])

  // Hors de l'écran, la rotation se met en veille ; elle reprend en revenant.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      const v = spin.current
      if (phase !== 'spin' || paused || !v) return
      if (e.isIntersecting) v.play().catch(() => {})
      else v.pause()
    })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [phase, paused])

  const toggle = () => {
    if (phase === 'scrub') {
      setPhase('play')
      film.current.play().catch(() => {})
      return
    }
    const v = phase === 'spin' ? spin.current : film.current
    if (paused) v.play().catch(() => {})
    else v.pause()
    setPaused(!paused)
  }
  // Le bouton n'apparaît que si le film n'est pas piloté par le défilement (animations réduites) ou pendant la rotation.
  const showBtn = phase !== 'scrub' || isReduced()

  return (
    <div className={`growfilm is-${phase}`} ref={wrap}>
      <video
        ref={film}
        className="growfilm__film"
        muted
        playsInline
        preload="auto"
        poster="/media/film-accueil-debut.webp"
        aria-hidden
        onEnded={() => setPhase('spin')}
      >
        <source src="/media/film-accueil-mobile.mp4" type="video/mp4" media={PORTRAIT} />
        <source src="/media/film-accueil.mp4" type="video/mp4" />
      </video>
      <video ref={spin} className="growfilm__spin" muted playsInline loop preload="auto" aria-hidden>
        <source src="/media/rotation-mobile.mp4" type="video/mp4" media={PORTRAIT} />
        <source src="/media/rotation.mp4" type="video/mp4" />
      </video>
      {showBtn && (
        <button
          type="button"
          className="loopvid__btn"
          onClick={toggle}
          aria-label={phase === 'scrub' || paused ? 'Lire l’animation' : 'Mettre l’animation en pause'}
        >
          {phase === 'scrub' || paused ? '▶' : '❚❚'}
        </button>
      )}
    </div>
  )
}
