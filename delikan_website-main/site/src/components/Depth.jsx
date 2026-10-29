import { useEffect, useRef } from 'react'

// Décor en profondeur, fixe derrière toute la page : trois plans qui glissent à des vitesses différentes
// quand on défile et quand la souris bouge (parallaxe). Le plus lointain bouge à peine, le plus proche
// presque autant que le contenu : on perçoit un espace derrière le texte et les photos.
//   - loin : grands halos de lumière chaude, très diffus ;
//   - milieu : disques de lumière floue, comme le bokeh d'un objectif ;
//   - près : fines particules dorées qui scintillent.
const LAYERS = [
  { name: 'far', count: 5, speed: 0.08, mouse: 14, size: [38, 62], unit: 'vw' },
  { name: 'mid', count: 16, speed: 0.32, mouse: 30, size: [48, 150], unit: 'px' },
  { name: 'near', count: 26, speed: 0.62, mouse: 54, size: [2, 5], unit: 'px' },
]

// Tirage pseudo-aléatoire reproductible : le décor est le même à chaque visite.
function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

const ITEMS = LAYERS.map((l, li) => {
  const r = rng(11 + li * 97)
  return Array.from({ length: l.count }, () => ({
    x: r() * 100, // % de la largeur
    y: r(), // position dans la hauteur virtuelle (0–1)
    s: l.size[0] + r() * (l.size[1] - l.size[0]),
    o: 0.45 + r() * 0.55,
    d: r() * 8, // décalage de scintillement
  }))
})

export default function Depth() {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const layers = [...el.querySelectorAll('.depth__layer')]
    let mx = 0
    let my = 0
    let tx = 0
    let ty = 0
    let raf

    const place = () => {
      const vh = window.innerHeight
      const span = vh * 1.6 // hauteur virtuelle sur laquelle les éléments se recyclent
      const sy = still ? 0 : window.scrollY
      tx += (mx - tx) * 0.06
      ty += (my - ty) * 0.06
      layers.forEach((layer, li) => {
        const l = LAYERS[li]
        layer.style.transform = `translate3d(${-tx * l.mouse}px, ${-ty * l.mouse}px, 0)`
        ;[...layer.children].forEach((node, i) => {
          const it = ITEMS[li][i]
          let y = (it.y * span - sy * l.speed) % span
          if (y < 0) y += span
          node.style.transform = `translate3d(0, ${y - vh * 0.3}px, 0)`
        })
      })
      if (!still) raf = requestAnimationFrame(place)
    }
    const onMove = (e) => {
      mx = e.clientX / window.innerWidth - 0.5
      my = e.clientY / window.innerHeight - 0.5
    }
    place()
    if (!still) window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div className="depth" ref={root} aria-hidden>
      {LAYERS.map((l, li) => (
        <div key={l.name} className={`depth__layer depth__layer--${l.name}`}>
          {ITEMS[li].map((it, i) => (
            <span
              key={i}
              style={{
                left: `${it.x}%`,
                width: `${it.s}${l.unit}`,
                height: `${it.s}${l.unit}`,
                opacity: it.o,
                animationDelay: `${-it.d}s`,
              }}
            />
          ))}
        </div>
      ))}
      <div className="depth__vignette" />
    </div>
  )
}
