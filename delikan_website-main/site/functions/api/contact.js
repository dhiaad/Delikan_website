// Fonction serveur Cloudflare Pages : reçoit le formulaire de la page Contact (POST /api/contact) et l'envoie
// par e-mail au cabinet via Resend (https://resend.com). Rien n'est stocké.
//
// À régler dans Cloudflare Pages → Paramètres → Variables d'environnement (en « secret ») :
//   RESEND_API_KEY  clé d'API Resend (seul réglage obligatoire)
//   CONTACT_TO      facultatif : adresse qui reçoit les messages (par défaut celle du cabinet, ci-dessous)
//   CONTACT_FROM    facultatif : expéditeur. Par défaut l'adresse de test de Resend, qui ne peut écrire qu'au
//                   propriétaire du compte Resend : créer ce compte avec l'adresse du cabinet suffit. Pour un
//                   expéditeur « @cabinet-delikan.fr », valider d'abord le domaine chez Resend.
// Ce dossier `functions/` doit se trouver à la racine du projet Pages (le dossier `site/`).

const SUBJECTS = ['Rendez-vous', 'Question', 'Autre']
const TO = 'cabinetdelikan@gmail.com'
const FROM = 'Site Cabinet Delikan <onboarding@resend.dev>'
const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

// Échappe le texte avant de le placer dans l'e-mail HTML.
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export async function onRequestPost({ request, env }) {
  let d
  try {
    d = await request.json()
  } catch {
    return json(400, { error: 'format' })
  }

  // Robot : le champ caché est rempli. On répond « envoyé » sans rien envoyer.
  if (d.website) return json(200, { ok: true })

  const name = String(d.name || '').trim().slice(0, 120)
  const email = String(d.email || '').trim().slice(0, 200)
  const phone = String(d.phone || '').trim().slice(0, 40)
  const subject = SUBJECTS.includes(d.subject) ? d.subject : 'Autre'
  const message = String(d.message || '').trim().slice(0, 2000)

  // Mêmes vérifications que dans le navigateur.
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10 || d.consent !== true) {
    return json(422, { error: 'champs' })
  }
  if (!env.RESEND_API_KEY) return json(503, { error: 'non configuré' })

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM || FROM,
      to: [env.CONTACT_TO || TO],
      reply_to: email, // « Répondre » dans la messagerie répond directement au patient
      subject: `[Site] ${subject} · ${name}`,
      text: `${subject}\n\nNom : ${name}\nE-mail : ${email}\nTéléphone : ${phone || '—'}\n\n${message}`,
      html: `<p><strong>${esc(subject)}</strong></p>
<p>Nom : ${esc(name)}<br>E-mail : ${esc(email)}<br>Téléphone : ${esc(phone || '—')}</p>
<p style="white-space:pre-wrap">${esc(message)}</p>`,
    }),
  })
  return res.ok ? json(200, { ok: true }) : json(502, { error: 'envoi' })
}
