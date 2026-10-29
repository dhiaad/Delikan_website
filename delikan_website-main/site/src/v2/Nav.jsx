import { useEffect, useState } from 'react'
import { CABINET, HOURS, NAV_PAGES } from '../data'
import { linkProps } from '../router'
import { Seal } from '../components/Logo'
import { setScrollLocked } from '../smoothScroll'
import { BookBtn, Tag } from './ui'

// Barre du haut, sobre : le sceau et le nom, les pages au centre, le rendez-vous à droite.
// Elle passe en clair sur les parties sombres, et ouvre sur téléphone un menu plein écran.
export default function Nav({ page }) {
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [today, setToday] = useState(null)
  useEffect(() => setToday(HOURS[(new Date().getDay() + 6) % 7]), [])

  // Teinte de la barre : claire quand une partie sombre passe dessous.
  useEffect(() => {
    const check = () => {
      const probe = document.elementsFromPoint(window.innerWidth / 2, 36)
      setDark(probe.some((el) => el.closest?.('[data-tone="dark"]')))
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [page.id])

  useEffect(() => {
    setScrollLocked(open)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  return (
    <>
      <header className={`bar ${dark || open ? 'bar--dark' : ''}`}>
        <a className="bar__brand" {...linkProps('accueil', null, close)} aria-label="Cabinet Delikan, accueil">
          <Seal compact className="bar__seal" />
          <span>
            Cabinet <b>Delikan</b>
          </span>
        </a>

        <nav className="bar__links" aria-label="Pages du site">
          {NAV_PAGES.filter((p) => p.bar).map((p) => (
            <a
              key={p.id}
              {...linkProps(p.id, null, close)}
              className={page.id === p.id ? 'is-active' : ''}
              aria-current={page.id === p.id ? 'page' : undefined}
            >
              {p.bar}
            </a>
          ))}
        </nav>

        <div className="bar__end">
          <a className="bar__phone" href={CABINET.phoneHref}>
            {CABINET.phone}
          </a>
          <BookBtn className="bar__book" variant={dark || open ? 'light' : 'dark'}>
            Rendez-vous
          </BookBtn>
          <button
            type="button"
            className="bar__menu"
            aria-expanded={open}
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Fermer' : 'Menu'}
          </button>
        </div>
      </header>

      {open && (
        <div className="sheet" data-tone="dark" data-lenis-prevent role="dialog" aria-modal="true" aria-label="Menu">
          <Tag dot>Navigation</Tag>
          <nav className="sheet__links">
            <a {...linkProps('accueil', null, close)}>Accueil</a>
            {NAV_PAGES.filter((p) => p.bar).map((p) => (
              <a key={p.id} {...linkProps(p.id, null, close)} aria-current={page.id === p.id ? 'page' : undefined}>
                {p.label}
              </a>
            ))}
          </nav>
          <div className="sheet__infos">
            <a href={CABINET.phoneHref}>
              <Tag>Téléphone</Tag>
              {CABINET.phone}
            </a>
            <span>
              <Tag>Aujourd’hui</Tag>
              {today ? today.time : '8h30 – 13h00'}
            </span>
            <a href={CABINET.maps} target="_blank" rel="noreferrer">
              <Tag>Adresse</Tag>
              {CABINET.street}, {CABINET.city}
            </a>
          </div>
          <BookBtn variant="light">Réserver sur Doctolib</BookBtn>
        </div>
      )}
    </>
  )
}
