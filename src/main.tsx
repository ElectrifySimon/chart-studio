import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// if the tab is holding an older tag, fetch once more with a fresh URL
fetch('./build.json', { cache: 'no-store' })
  .then((r) => (r.ok ? r.json() : null))
  .then((b: { build?: string } | null) => {
    if (!b?.build || b.build === __BUILD__) return
    if (location.search.includes('b=')) return
    location.replace(location.pathname + '?b=' + Date.now())
  })
  .catch(() => { /* file:// or offline: nothing to do */ })
