import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

// Conditions partagées par toutes les animations (gsap.matchMedia).
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 900px) and (pointer: fine)',
}

let lenis = null

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches

// Lenis uniquement à la souris : sur écran tactile on garde le défilement natif.
export function initSmoothScroll() {
  if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return () => {}
  lenis = new Lenis({ duration: 1.15, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
    lenis = null
  }
}

export function setScrollLocked(locked) {
  if (lenis) locked ? lenis.stop() : lenis.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export function scrollToId(id) {
  const target = id === 'top' ? 0 : document.getElementById(id)
  if (target === null) return
  // Un élément peut demander de l'espace au-dessus de lui (scroll-margin-top en CSS), pour ne pas finir sous la barre.
  const margin = target ? parseFloat(getComputedStyle(target).scrollMarginTop) || 0 : 0
  if (lenis) lenis.scrollTo(target, { offset: -margin, duration: 1.4 })
  else if (id === 'top') window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  else target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

// Place la page à une position précise, sans animation (sert à recaler le défilement sans saut visible).
export function scrollToNow(y) {
  ScrollTrigger.clearScrollMemory()
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
  window.scrollTo(0, y)
}

// Remonte en haut sans animation (changement de page). ScrollTrigger mémorise la position de défilement pour la
// restaurer lors de ses recalculs : on vide cette mémoire, sinon la nouvelle page s'ouvrirait à la position de
// l'ancienne (tout en bas après un clic dans le pied de page).
export function scrollToTopNow() {
  ScrollTrigger.clearScrollMemory()
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  window.scrollTo(0, 0)
}
