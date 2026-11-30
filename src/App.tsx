import { useEffect } from 'react'
import { href, useRoute } from './router'
import { useSettings } from './db/settings'
import Home from './pages/Home'
import Countries from './pages/Countries'
import ToCheck from './pages/ToCheck'
import SettingsPage from './pages/SettingsPage'
import ReviewPage from './pages/Review'
import LearnPage from './pages/Learn'
import SprintPage from './pages/Sprint'
import EliminationPage from './pages/Elimination'
import ImportPage from './pages/Import'
import StatsPage from './pages/Stats'
import SessionPage from './pages/Session'

const NAV: { path: string; label: string }[] = [
  { path: '', label: 'Coach' },
  { path: 'learn', label: 'Learn' },
  { path: 'cards', label: 'Cards' },
  { path: 'sprint', label: 'Sprint' },
  { path: 'elimination', label: 'Elimination' },
  { path: 'import', label: 'Import' },
  { path: 'stats', label: 'Stats' },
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
    case 'session':
      content = <SessionPage />
      break
    case 'learn':
      content = <LearnPage key={route[1] ?? ''} moduleId={route[1]} />
      break
    case 'cards':
      content = <ReviewPage />
      break
    case 'sprint':
      content = <SprintPage />
      break
    case 'elimination':
      content = <EliminationPage />
      break
    case 'import':
      content = <ImportPage />
      break
    case 'stats':
      content = <StatsPage />
      break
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
          {settings?.session && !settings.session.finished && page !== 'session' && (
            <a href={href('session')} className="active">
              ▶ Session
            </a>
          )}
        </nav>
      </header>
      <main className="main">{content}</main>
    </div>
  )
}
