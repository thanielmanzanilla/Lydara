import { Card } from '../../shared/Card.tsx'
import { ApiStatus } from './ApiStatus.tsx'

/** Shows the home page: a welcome card and a card with the API status. */
export function HomePage() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <Card title="Welcome">
        <p>A stock researching app</p>
      </Card>

      <Card title="API status">
        <ApiStatus />
      </Card>
    </div>
  )
}
