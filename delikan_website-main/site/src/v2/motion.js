import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { MQ } from '../smoothScroll'

// Animations communes, déclarées par attributs dans le balisage :
//   data-lines    : titre révélé ligne par ligne derrière un masque ;
//   data-reveal   : bloc qui monte en fondu (data-delay en secondes) ;
//   data-words    : texte qui s'allume mot à mot au rythme du défilement ;
//   data-parallax : image qui glisse doucement dans son cadre ;
//   data-frame    : photo encadrée qui se pose doucement au défilement (galerie du cabinet).
// Rien ne bouge si le visiteur a demandé moins d'animations.
export function useReveals(scope, deps = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        // Le découpage des textes (coûteux) se fait juste avant qu'ils arrivent à l'écran, pas tous au chargement.
        // aria: 'none' : le texte reste lu normalement, sans étiquette ARIA ajoutée.
        const whenNear = (el, fn) => ScrollTrigger.create({ trigger: el, start: 'top bottom+=300', once: true, onEnter: fn })
        gsap.utils.toArray('[data-lines]').forEach((el) => {
          whenNear(el, () =>
            SplitText.create(el, {
              type: 'lines',
              mask: 'lines',
              aria: 'none',
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 110,
                  duration: 1.25,
                  stagger: 0.08,
                  ease: 'expo.out',
                  scrollTrigger: { trigger: el, start: 'top 90%', once: true },
                }),
            }),
          )
        })
        gsap.utils.toArray('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            y: 36,
            opacity: 0,
            duration: 1.1,
            delay: Number(el.dataset.delay || 0),
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        })
        gsap.utils.toArray('[data-words]').forEach((el) => {
          whenNear(el, () => {
            const split = SplitText.create(el, { type: 'words', aria: 'none' })
            // Sur fond sombre, les mots passent d'un gris éteint (encore lisible : contraste AA des grands textes) au
            // blanc ; sur fond clair, ils se densifient.
            const dark = el.closest('[data-tone="dark"]')
            gsap.fromTo(
              split.words,
              dark ? { color: '#6b665e' } : { opacity: 0.6 },
              {
                ...(dark ? { color: '#e8e6df' } : { opacity: 1 }),
                stagger: 0.12,
                ease: 'none',
                // Tout le texte est allumé avant d'atteindre le bas du tiers supérieur : jamais à moitié gris quand on lit.
                scrollTrigger: { trigger: el, start: 'top 92%', end: 'bottom 72%', scrub: true },
              },
            )
          })
        })
        // data-frame : dans son cadre, la photo se pose doucement (léger zoom arrière) au rythme du défilement.
        gsap.utils.toArray('[data-frame] img').forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.14 },
            { scale: 1, ease: 'none', scrollTrigger: { trigger: img.closest('[data-frame]'), start: 'top bottom', end: 'bottom 45%', scrub: true } },
          )
        })
        gsap.utils.toArray('[data-parallax]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -7 },
            {
              yPercent: 7,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })
      })
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  )
}
