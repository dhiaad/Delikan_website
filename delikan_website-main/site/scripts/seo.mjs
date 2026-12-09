// Après la construction (npm run build) : robots.txt, sitemap.xml, page 404 et adresses absolues pour le partage.
// L'adresse du site vient de SITE.url (src/data.js). Tant qu'elle n'est pas renseignée, le sitemap n'est pas
// produit (il exige des adresses complètes) et un avertissement s'affiche.
import { readFileSync, writeFileSync } from 'node:fs'
import { PAGES, SITE } from '../src/data.js'

const DIST = 'dist'
const url = SITE.url?.replace(/\/+$/, '')
const today = new Date().toISOString().slice(0, 10)

// robots.txt : tout le site est ouvert aux moteurs de recherche.
writeFileSync(`${DIST}/robots.txt`, `User-agent: *\nAllow: /\n${url ? `\nSitemap: ${url}/sitemap.xml\n` : ''}`)

if (url) {
  // sitemap.xml : une entrée par page, l'accueil en priorité.
  const entries = PAGES.map((p) => {
    const loc = p.id === 'accueil' ? `${url}/` : `${url}/${p.id}`
    const priority = p.id === 'accueil' ? '1.0' : p.hidden ? '0.3' : '0.8'
    return `  <url><loc>${loc}</loc><lastmod>${today}</lastmod><priority>${priority}</priority></url>`
  })
  writeFileSync(
    `${DIST}/sitemap.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`,
  )
  // Adresses absolues pour l'image de partage et les données structurées, et adresse canonique de l'accueil.
  let html = readFileSync(`${DIST}/index.html`, 'utf8')
  html = html
    .replaceAll('content="/og-image.jpg"', `content="${url}/og-image.jpg"`)
    .replace('"image": "/og-image.jpg"', `"image": "${url}/og-image.jpg", "url": "${url}/"`)
    .replace('</head>', `  <link rel="canonical" href="${url}/" />\n    <meta property="og:url" content="${url}/" />\n  </head>`)
  writeFileSync(`${DIST}/index.html`, html)
} else {
  console.warn('\n⚠ SITE.url n’est pas renseigné dans src/data.js : sitemap.xml non produit, liens de partage relatifs.\n')
}

// Une page HTML par adresse (cabinet.html, implantologie.html…) : l'hébergeur sert /implantologie directement, avec un
// code 200, sans règle de redirection (Cloudflare ignorait « /* /index.html 200 » et renvoyait vers l'accueil les
// réécritures page par page). Chaque fichier porte déjà le titre, la description et l'adresse canonique de sa page :
// Google les lit sans exécuter le JavaScript. Le site lui-même est identique sur toutes les pages.
const home = readFileSync(`${DIST}/index.html`, 'utf8')
const esc = (t) => t.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const pageHtml = (p) => {
  const title = `${p.label} · Dr Ibrahim Delikan, chirurgien-dentiste à Saint-Estève`
  let html = home
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${esc(p.seo || '')}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(title)}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/, `<meta property="og:description" content="${esc(p.seo || '')}" />`)
    // La photo d'accueil n'est préchargée que sur l'accueil.
    .replace(/<!-- Photo d'accueil[^>]*-->\s*<link\s+rel="preload"[^>]*\/>\s*/, '')
  if (url) html = html.replaceAll(`href="${url}/"`, `href="${url}/${p.id}"`).replaceAll(`og:url" content="${url}/"`, `og:url" content="${url}/${p.id}"`)
  return html
}
for (const p of PAGES.filter((p) => p.id !== 'accueil')) writeFileSync(`${DIST}/${p.id}.html`, pageHtml(p))

// Page 404 servie par l'hébergeur pour toute adresse inconnue (avec un vrai code 404) : le site affiche sa page
// « introuvable ». Pas d'adresse canonique ni d'indexation pour elle.
writeFileSync(
  `${DIST}/404.html`,
  pageHtml({ id: '', label: 'Page introuvable', seo: 'Cette page n’existe pas sur le site du cabinet dentaire du Dr Ibrahim Delikan.' })
    .replace(/\s*<link rel="canonical"[^>]*>/, '')
    .replace('content="index, follow"', 'content="noindex"'),
)
console.log(`SEO : robots.txt${url ? ', sitemap.xml' : ''}, ${PAGES.length - 1} pages HTML, 404.html`)
