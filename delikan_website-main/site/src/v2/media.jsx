import { useEffect, useRef, useState } from 'react'

const REDUCED = '(prefers-reduced-motion: reduce)'
const isReduced = () => typeof window !== 'undefined' && window.matchMedia(REDUCED).matches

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

// Fond spatial derrière l'implant qui tourne : un noir profond et des étoiles blanches sur trois profondeurs.
// Les lointaines sont nombreuses, minuscules et fixes ; les proches, rares et plus nettes, s'écartent lentement du
// centre, comme si l'on avançait doucement. La souris décale légèrement les plans (parallaxe). Immobile si les
// animations sont réduites.
function Space({ active }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!active) return
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const still = isReduced()
    let w = 0
    let h = 0
    let dpr = 1
    let stars = []
    let sky = null
    let raf = 0
    let visible = true
    let mx = 0
    let my = 0
    const rnd = (a, b) => a + Math.random() * (b - a)
    const spawn = (anywhere) => {
      const z = Math.random() ** 2.2 // beaucoup d'étoiles lointaines, quelques proches
      const r = anywhere ? Math.sqrt(Math.random()) * 1.15 : rnd(0.02, 0.2)
      return { r, a: Math.random() * Math.PI * 2, z, b: rnd(0.45, 1), tw: rnd(0.3, 1.2), ph: rnd(0, 6.3) }
    }
    // Ciel lointain : noir profond et poussière d'étoiles immobile, peints une fois.
    const paintSky = () => {
      sky = document.createElement('canvas')
      sky.width = w
      sky.height = h
      const g = sky.getContext('2d')
      g.fillStyle = '#030304'
      g.fillRect(0, 0, w, h)
      for (let k = 0; k < (w * h) / 700; k++) {
        g.fillStyle = `rgba(255,255,255,${rnd(0.05, 0.28) ** 1.4})`
        const sz = dpr * rnd(0.4, 0.9)
        g.fillRect(Math.random() * w, Math.random() * h, sz, sz)
      }
      // Bords à peine plus sombres : le regard reste au centre, sur l'implant.
      const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) / 2)
      v.addColorStop(0, 'rgba(0,0,0,0)')
      v.addColorStop(1, 'rgba(0,0,0,0.6)')
      g.fillStyle = v
      g.fillRect(0, 0, w, h)
    }
    const resize = () => {
      const r = cv.getBoundingClientRect()
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = cv.width = Math.round(r.width * dpr)
      h = cv.height = Math.round(r.height * dpr)
      stars = Array.from({ length: Math.round((r.width * r.height) / 1400) }, () => spawn(true))
      paintSky()
    }
    let last = performance.now()
    const frame = (now) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.globalAlpha = 1
      ctx.drawImage(sky, 0, 0)
      const cx = w / 2
      const cy = h / 2
      const R = Math.hypot(w, h) / 2
      for (const st of stars) {
        if (!still) {
          st.r *= 1 + dt * (0.004 + st.z * 0.035) // s'écarte du centre, plus vite pour les étoiles proches
          if (st.r > 1.2) Object.assign(st, spawn(false))
        }
        const px = cx + Math.cos(st.a) * st.r * R - mx * st.z * 18 * dpr
        const py = cy + Math.sin(st.a) * st.r * R - my * st.z * 18 * dpr
        const tw = still ? 1 : 0.7 + 0.3 * Math.sin((now / 1000) * st.tw + st.ph)
        const fade = Math.min(1, st.r / 0.15) // naissance douce près du centre
        const al = st.b * tw * fade * (0.35 + st.z * 0.65)
        const size = dpr * (0.35 + st.z * 1.25) * (0.75 + st.r * 0.5)
        ctx.fillStyle = '#fff'
        ctx.globalAlpha = al
        ctx.beginPath()
        ctx.arc(px, py, size, 0, Math.PI * 2)
        ctx.fill()
        if (st.z > 0.55) {
          // Les plus proches gardent un très léger halo.
          ctx.globalAlpha = al * 0.12
          ctx.beginPath()
          ctx.arc(px, py, size * 3, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      if (!still && visible) raf = requestAnimationFrame(frame)
    }
    const onMove = (e) => {
      mx = e.clientX / window.innerWidth - 0.5
      my = e.clientY / window.innerHeight - 0.5
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(frame)
    })
    resize()
    frame(performance.now())
    io.observe(cv)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [active])
  return <canvas ref={ref} className="growfilm__space" />
}

// Film de l'accueil, dans la scène qui s'ouvre (Grow). Le film est une suite d'images (WebP) dessinées sur un canevas :
// chaque position de défilement affiche immédiatement la bonne image, en avant comme en arrière, et deux images
// voisines sont fondues l'une dans l'autre pour un mouvement parfaitement fluide. À la dernière image, une rotation
// continue de l'implant prend le relais (vidéo bouclée sans couture, raccordée sur la fin du film).
// Paysage 1920 × 1080 sur ordinateur, vertical 900 × 1600 sur téléphone.
const FRAMES = 245
const PORTRAIT = '(max-aspect-ratio: 4/5)'
const frameUrl = (dir, i) => `/media/film/${dir}/${String(i).padStart(3, '0')}.webp`

export function GrowFilm() {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const spin = useRef(null)
  const [phase, setPhase] = useState('scrub') // scrub | spin
  const [rolling, setRolling] = useState(false) // la rotation joue : on peut masquer le canevas

  useEffect(() => {
    const scene = wrap.current?.closest('.grow')
    const cv = canvas.current
    if (!scene || !cv) return
    const ctx = cv.getContext('2d')
    const dir = window.matchMedia(PORTRAIT).matches ? 'p' : 'l'
    const imgs = new Array(FRAMES)
    let target = isReduced() ? FRAMES - 1 : 0
    let shown = target
    let raf = 0
    let alive = true

    // Dessin « cover » d'une image, avec une opacité (fondu entre deux images voisines).
    const cover = (img, alpha) => {
      const cw = cv.width
      const ch = cv.height
      const k = Math.max(cw / img.naturalWidth, ch / img.naturalHeight)
      const w = img.naturalWidth * k
      const h = img.naturalHeight * k
      ctx.globalAlpha = alpha
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h)
    }
    const nearest = (i) => {
      for (let d = 0; d < FRAMES; d++) {
        if (imgs[i - d]?.complete && imgs[i - d].naturalWidth) return i - d
        if (imgs[i + d]?.complete && imgs[i + d].naturalWidth) return i + d
      }
      return -1
    }
    const draw = () => {
      const a = Math.floor(shown)
      const ia = nearest(a)
      if (ia < 0) return
      cover(imgs[ia], 1)
      const b = Math.min(FRAMES - 1, a + 1)
      const f = shown - a
      if (f > 0.01 && imgs[b]?.complete && imgs[b].naturalWidth) cover(imgs[b], f)
      ctx.globalAlpha = 1
    }
    const tick = () => {
      raf = 0
      shown += (target - shown) * 0.22
      if (Math.abs(target - shown) < 0.01) shown = target
      draw()
      if (shown !== target) raf = requestAnimationFrame(tick)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const size = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      cv.width = Math.round(r.width * dpr)
      cv.height = Math.round(r.height * dpr)
      draw()
    }

    // Chargement : la première et la dernière image d'abord, puis tout le reste, quelques-unes à la fois.
    const order = [0, FRAMES - 1, ...Array.from({ length: FRAMES - 2 }, (_, i) => i + 1)]
    let next = 0
    const loadOne = () => {
      if (!alive || next >= order.length) return
      const i = order[next++]
      const img = new Image()
      img.decoding = 'async'
      img.onload = img.onerror = () => {
        if (Math.abs(i - shown) < 2 || i === 0) draw()
        loadOne()
      }
      img.src = frameUrl(dir, i)
      imgs[i] = img
    }
    const start = () => {
      for (let k = 0; k < 6; k++) loadOne()
    }
    // Les images du film se chargent après la page (pour ne pas la ralentir), quand la scène approche.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        if (document.readyState === 'complete') start()
        else window.addEventListener('load', start, { once: true })
      },
      { rootMargin: '150% 0px' },
    )
    io.observe(scene)

    const onProgress = (e) => {
      target = e.detail * (FRAMES - 1)
      kick()
    }
    const onDone = () => {
      target = shown = FRAMES - 1
      draw()
      setPhase('spin')
    }
    size()
    window.addEventListener('resize', size)
    scene.addEventListener('grow:progress', onProgress)
    scene.addEventListener('grow:done', onDone)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', size)
      scene.removeEventListener('grow:progress', onProgress)
      scene.removeEventListener('grow:done', onDone)
    }
  }, [])

  // La rotation tourne seulement quand la scène est à l'écran (et jamais si les animations sont réduites).
  useEffect(() => {
    const v = spin.current
    if (phase !== 'spin' || !v || isReduced()) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()))
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [phase])

  return (
    <div className={`growfilm is-${phase} ${rolling ? 'is-rolling' : ''}`} ref={wrap} aria-hidden>
      <Space active={phase === 'spin'} />
      <canvas ref={canvas} className="growfilm__film" />
      <video ref={spin} className="growfilm__spin" muted playsInline loop preload="auto" onPlaying={() => setRolling(true)}>
        <source src="/media/rotation-mobile.mp4" type="video/mp4" media={PORTRAIT} />
        <source src="/media/rotation.mp4" type="video/mp4" />
      </video>
    </div>
  )
}
