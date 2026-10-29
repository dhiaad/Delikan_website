import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Polices hébergées avec le site (aucun appel à Google Fonts : pas de transfert d'adresse IP à un tiers).
import '@fontsource-variable/inter-tight/wght.css'
import '@fontsource-variable/oswald/wght.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource-variable/bodoni-moda/opsz-italic.css'
import './arch.css'
import './v2/v2.css'
import App from './v2/App.jsx'

// Version 2 (branche nouvelle-version). La version précédente reste dans src/App.jsx et la branche main.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
