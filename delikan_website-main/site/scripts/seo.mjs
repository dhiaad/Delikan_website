// Après la construction (npm run build) : robots.txt, sitemap.xml, page 404 et adresses absolues pour le partage.
// L'adresse du site vient de SITE.url (src/data.js). Tant qu'elle n'est pas renseignée, le sitemap n'est pas
// produit (il exige des adresses complètes) et un avertissement s'affiche.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'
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

// Page 404 servie par les hébergeurs statiques : c'est le site lui-même, qui affiche sa page « introuvable ».
copyFileSync(`${DIST}/index.html`, `${DIST}/404.html`)
console.log(`SEO : robots.txt${url ? ', sitemap.xml' : ''}, 404.html`)
