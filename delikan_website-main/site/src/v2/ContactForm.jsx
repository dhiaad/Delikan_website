// Formulaire de contact de la page Contact, sur le modèle des réglages d'iPhone : champs regroupés dans des
// blocs arrondis, libellé à gauche et saisie à droite, choix de l'objet en commande segmentée, accord en
// interrupteur. Le message part en e-mail par la fonction serveur `functions/api/contact.js`.
import { useState } from 'react'
import { CABINET } from '../data'
import { linkProps } from '../router'

const SUBJECTS = ['Rendez-vous', 'Question', 'Autre']
const EMPTY = { name: '', email: '', phone: '', subject: SUBJECTS[0], message: '', consent: false, website: '' }

// Vérifications côté navigateur ; le serveur refait les mêmes.
function check(v) {
  const err = {}
  if (v.name.trim().length < 2) err.name = 'Indiquez votre nom.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) err.email = 'Adresse e-mail invalide.'
  if (v.phone && !/^[+\d][\d .-]{8,}$/.test(v.phone.trim())) err.phone = 'Numéro invalide.'
  if (v.message.trim().length < 10) err.message = 'Votre message est trop court.'
  if (!v.consent) err.consent = 'Votre accord est nécessaire pour vous répondre.'
  return err
}

export default function ContactForm() {
  // Arrivée par /contact#question (bouton « J'ai une question ») : l'objet « Question » est déjà choisi.
  const [v, setV] = useState(() =>
    typeof location !== 'undefined' && location.hash === '#question' ? { ...EMPTY, subject: 'Question' } : EMPTY,
  )
  const [err, setErr] = useState({})
  // idle → sending → sent | failed
  const [state, setState] = useState('idle')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const found = check(v)
    setErr(found)
    if (Object.keys(found).length) {
      document.getElementById(`cf-${Object.keys(found)[0]}`)?.focus()
      return
    }
    setState('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(v),
      })
      if (!res.ok) throw new Error(String(res.status))
      setState('sent')
      setV(EMPTY)
    } catch {
      setState('failed')
    }
  }

  // Écran de confirmation, comme une feuille iOS « Envoyé ».
  if (state === 'sent') {
    return (
      <div className="cform cform--done" role="status">
        <span className="cform__check" aria-hidden>
          <svg viewBox="0 0 24 24">
            <path d="M6 12.5 10 16.5 18 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className="cform__title">Message envoyé</h2>
        <p className="cform__foot">Le secrétariat vous répond dès que possible, aux heures d’ouverture.</p>
        <button type="button" className="cform__link" onClick={() => setState('idle')}>
          Écrire un autre message
        </button>
      </div>
    )
  }

  const field = (k, label, props = {}) => (
    <label className={`cform__row ${err[k] ? 'is-error' : ''}`} htmlFor={`cf-${k}`}>
      <span className="cform__label">{label}</span>
      <input
        id={`cf-${k}`}
        className="cform__input"
        value={v[k]}
        onChange={set(k)}
        aria-invalid={!!err[k]}
        aria-describedby={err[k] ? `cf-${k}-err` : undefined}
        {...props}
      />
    </label>
  )
  const errors = ['name', 'email', 'phone'].filter((k) => err[k])

  return (
    <form className="cform" id="question" onSubmit={submit} noValidate aria-labelledby="cform-titre">
      <h2 className="cform__title" id="cform-titre">
        Écrire au cabinet
      </h2>

      {/* Bloc 1 : coordonnées. */}
      <div className="cform__group">
        {field('name', 'Nom', { autoComplete: 'name', placeholder: 'Prénom et nom', required: true })}
        {field('email', 'E-mail', { type: 'email', autoComplete: 'email', placeholder: 'vous@exemple.fr', required: true })}
        {field('phone', 'Téléphone', { type: 'tel', autoComplete: 'tel', placeholder: 'Facultatif' })}
      </div>
      {errors.map((k) => (
        <p key={k} className="cform__error" id={`cf-${k}-err`}>
          {err[k]}
        </p>
      ))}

      {/* Bloc 2 : objet, en commande segmentée. */}
      <p className="cform__caption" id="cf-subject-label">
        Objet
      </p>
      <div className="cform__segment" role="radiogroup" aria-labelledby="cf-subject-label">
        {SUBJECTS.map((s) => (
          <label key={s} className={v.subject === s ? 'is-on' : ''}>
            <input type="radio" name="subject" value={s} checked={v.subject === s} onChange={set('subject')} />
            {s}
          </label>
        ))}
      </div>

      {/* Bloc 3 : message. */}
      <p className="cform__caption">Message</p>
      <div className={`cform__group ${err.message ? 'is-error' : ''}`}>
        <textarea
          id="cf-message"
          className="cform__input cform__area"
          rows={5}
          maxLength={2000}
          value={v.message}
          onChange={set('message')}
          placeholder="Votre message"
          aria-label="Message"
          aria-invalid={!!err.message}
          aria-describedby="cf-message-help"
        />
      </div>
      <p className={err.message ? 'cform__error' : 'cform__foot'} id="cf-message-help">
        {err.message ||
          'Ne détaillez pas d’informations médicales ici. Pour une urgence, appelez le cabinet ou composez le 15.'}
      </p>

      {/* Bloc 4 : accord, en interrupteur. */}
      <div className={`cform__group ${err.consent ? 'is-error' : ''}`}>
        <label className="cform__row cform__row--switch" htmlFor="cf-consent">
          <span className="cform__label cform__label--wide">J’accepte que ces informations servent à me répondre</span>
          <input
            id="cf-consent"
            type="checkbox"
            role="switch"
            className="cform__switch"
            checked={v.consent}
            onChange={set('consent')}
            aria-describedby="cf-consent-help"
          />
        </label>
      </div>
      <p className={err.consent ? 'cform__error' : 'cform__foot'} id="cf-consent-help">
        {err.consent || (
          <>
            Elles ne sont ni conservées sur le site ni transmises à des tiers.{' '}
            <a {...linkProps('confidentialite')}>Confidentialité</a>
          </>
        )}
      </p>

      {/* Piège à robots : champ invisible que seuls les robots remplissent. */}
      <input className="cform__trap" name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} aria-hidden />

      <button type="submit" className="cform__send" disabled={state === 'sending'}>
        {state === 'sending' ? <span className="cform__spin" aria-label="Envoi en cours" /> : 'Envoyer'}
      </button>
      {state === 'failed' && (
        <p className="cform__error" role="alert">
          L’envoi n’a pas abouti. Réessayez, ou appelez le <a href={CABINET.phoneHref}>{CABINET.phone}</a>.
        </p>
      )}
    </form>
  )
}
