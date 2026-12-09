// Petite animation d'ouverture de la page Implantologie (environ 2 s) : sur fond sombre, les trois pièces
// de l'implant s'assemblent en dessin doré (l'implant monte, le pilier s'y pose, la couronne vient coiffer
// le tout), puis le rideau se lève sur la page. Un clic ou une touche la passe. Rien ne s'affiche si le
// visiteur a demandé moins d'animations.
import { useEffect, useState } from 'react'

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function ImplantIntro() {
  const [on, setOn] = useState(() => !reduced())

  useEffect(() => {
    if (!on) return
    const skip = () => setOn(false)
    const t = setTimeout(skip, 2600) // durée totale, rideau compris
    addEventListener('keydown', skip)
    return () => {
      clearTimeout(t)
      removeEventListener('keydown', skip)
    }
  }, [on])

  if (!on) return null
  return (
    <div className="intro-imp" onClick={() => setOn(false)} aria-hidden>
      <svg viewBox="0 0 120 220" className="intro-imp__svg">
        {/* Couronne */}
        <g className="intro-imp__crown">
          <path d="M30 22C30 9 45 4 60 11 75 4 90 9 90 22c2 20-4 37-10 45H40c-6-8-12-25-10-45Z" />
        </g>
        {/* Pilier */}
        <g className="intro-imp__abut">
          <path d="M45 72h30l-4 26H49Z" />
        </g>
        {/* Implant (vis) */}
        <g className="intro-imp__screw">
          <path d="M47 104h26l-2 82c-2 14-20 14-22 0Z" />
          {[116, 128, 140, 152, 164, 176].map((y) => (
            <path key={y} d={`M45 ${y}l30 5`} />
          ))}
        </g>
      </svg>
      <p className="intro-imp__label">Implantologie</p>
    </div>
  )
}
