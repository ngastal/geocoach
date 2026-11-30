import { useEffect, useState } from 'react'

/** Minimal "#" routing (works on GitHub Pages with no setup). */
export function useRoute(): string[] {
  const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => {
      setRoute(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export function href(path: string): string {
  return '#/' + path
}

export function go(path: string): void {
  window.location.hash = href(path)
}
