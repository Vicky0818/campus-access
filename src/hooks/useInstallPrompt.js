import { useEffect, useState } from 'react'

// Custom hook: offers an "Install app" button where the browser supports it (Chrome, Edge, Android).
// iPhone Safari does not fire this event; there the user uses Share -> Add to Home Screen.
export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault() // keep the event so our own button can show it later
      setPromptEvent(event)
    }
    const onInstalled = () => {
      setPromptEvent(null)
      setNote('App installed.')
    }

    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  async function install() {
    try {
      await promptEvent.prompt()
      const choice = await promptEvent.userChoice
      setNote(
        choice.outcome === 'accepted' ? 'Installation requested.' : 'You can install later from the browser menu.',
      )
    } catch {
      setNote('Use the browser menu to install this app.')
    }
    setPromptEvent(null)
  }

  return { canInstall: promptEvent !== null, install, note }
}
