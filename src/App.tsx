import { useEffect } from 'react'
import { href, useRoute } from './router'
import { useSettings } from './db/settings'
import Home from './pages/Home'
import Countries from './pages/Countries'
import ToCheck from './pages/ToCheck'
import SettingsPage from './pages/SettingsPage'

const NAV: { path: string; label: string }[] = [
  { path: '', label: 'Coach' },
  { path: 'countries', label: 'Countries' },
  { path: 'to-check', label: 'To check' },
  { path: 'settings', label: 'Settings' },
]

export default function App() {
  const route = useRoute()
  const settings = useSettings()
  const page = route[0] ?? ''

  useEffect(() => {
    const t = settings?.theme ?? 'auto'
    if (t === 'auto') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = t
  }, [settings?.theme])

  let content
  switch (page) {
    case 'countries':
      content = <Countries iso={route[1]} />
      break
    case 'to-check':
      content = <ToCheck />
      break
    case 'settings':
      content = <SettingsPage />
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
