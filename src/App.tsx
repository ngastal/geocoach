import { useEffect } from 'react'
import { href, useRoute } from './router'
import { useSettings } from './db/settings'
import Home from './pages/Home'
import Fiches from './pages/Fiches'
import AVerifier from './pages/AVerifier'
import Reglages from './pages/Reglages'

const NAV: { path: string; label: string }[] = [
  { path: '', label: 'Coach' },
  { path: 'fiches', label: 'Fiches' },
  { path: 'a-verifier', label: 'À vérifier' },
  { path: 'reglages', label: 'Réglages' },
]

export default function App() {
  const route = useRoute()
  const settings = useSettings()
  const page = route[0] ?? ''

  useEffect(() => {
    const t = settings?.theme ?? 'auto'
    if (t === 'auto') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = t === 'sombre' ? 'dark' : 'light'
  }, [settings?.theme])

  let content
  switch (page) {
    case 'fiches':
      content = <Fiches iso={route[1]} />
      break
    case 'a-verifier':
      content = <AVerifier />
      break
    case 'reglages':
      content = <Reglages />
      break
    default:
      content = <Home />
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href={href('')}>
          <span aria-hidden>🧭</span> GeoCoach
        </a>
        <nav className="nav">
          {NAV.map((n) => (
            <a key={n.path} href={href(n.path)} className={page === n.path ? 'active' : ''}>
              {n.label}
            </a>
          ))}
        </nav>
      </header>
      <main className="main">{content}</main>
    </div>
  )
}
