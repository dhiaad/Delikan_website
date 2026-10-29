import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { MQ } from '../smoothScroll'

// Animations communes, déclarées par attributs dans le balisage :
//   data-lines    : titre révélé ligne par ligne derrière un masque ;
//   data-reveal   : bloc qui monte en fondu (data-delay en secondes) ;
//   data-words    : texte qui s'allume mot à mot au rythme du défilement ;
//   data-parallax : image qui glisse doucement dans son cadre.
// Rien ne bouge si le visiteur a demandé moins d'animations.
export function useReveals(scope, deps = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.utils.toArray('[data-lines]').forEach((el) => {
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.25,
                stagger: 0.08,
                ease: 'expo.out',
                scrollTrigger: { trigger: el, start: 'top 90%', once: true },
              }),
          })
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
          const split = SplitText.create(el, { type: 'words' })
          gsap.fromTo(
            split.words,
            { opacity: 0.16 },
            {
              opacity: 1,
              stagger: 0.12,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: true },
            },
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
