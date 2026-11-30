import { useEffect, useState } from 'react'

// Custom hook: true while a CSS media query matches, e.g. useMediaQuery('(min-width: 900px)').
// Used to show the form and the list side by side on wide screens,
// and one at a time (with bottom navigation) on phones.
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = (event) => setMatches(event.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])

  return matches
}
