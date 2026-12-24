import { useEffect, useState } from 'react'

type Status = 'checking' | 'online' | 'offline'

// Gray when offline, not red: red is reserved for losses.
const display = {
  checking: { text: 'Checking...', dot: 'bg-dim' },
  online: { text: 'Connected', dot: 'bg-green-500' },
  offline: { text: 'Offline', dot: 'bg-dim' },
}

export function ApiStatus() {
  const [status, setStatus] = useState<Status>('checking')

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch('/api/v1/health')
        setStatus(response.ok ? 'online' : 'offline')
      } catch {
        setStatus('offline')
      }
    }

    checkHealth()
  }, [])

  return (
    <p className="flex items-center gap-2">
      <span className={`size-2 rounded-full ${display[status].dot}`} />
      {display[status].text}
    </p>
  )
}
