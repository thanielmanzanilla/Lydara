import { useEffect, useState } from 'react'

/** What we know about the backend so far. */
type Status = 'checking' | 'online' | 'offline'

// The text and the dot color for each status.
// Gray when offline, not red: red is reserved for losses.
const display = {
  checking: { text: 'Checking...', dot: 'bg-dim' },
  online: { text: 'Connected', dot: 'bg-green-500' },
  offline: { text: 'Offline', dot: 'bg-dim' },
}

/** Shows whether the backend is working, as a colored dot and a word. */
export function ApiStatus() {
  const [status, setStatus] = useState<Status>('checking')

  useEffect(() => {
    /**
     * Asks the backend if it's working, then updates the status.
     *
     * @returns A promise with no value. It finishes once the status is updated.
     */
    async function checkHealth() {
      try {
        const response = await fetch('/api/v1/health')
        // fetch doesn't fail on error codes such as 503, so check response.ok.
        setStatus(response.ok ? 'online' : 'offline')
      } catch {
        // We only get here if there was no reply at all.
        setStatus('offline')
      }
    }

    checkHealth()
    // The empty list means: only run this when the component first appears.
  }, [])

  return (
    <p className="flex items-center gap-2">
      <span className={`size-2 rounded-full ${display[status].dot}`} />
      {display[status].text}
    </p>
  )
}
