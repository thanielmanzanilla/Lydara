import { Card } from '../../shared/Card.tsx'

export function HomePage() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <Card title="Welcome">
        <p>A stock researching app</p>
      </Card>

      <Card title="API status">
        <p className="flex items-center gap-2 text-muted">
          {/* Gray, not red: red is reserved for losses. */}
          <span aria-hidden="true" className="size-1.5 rounded-full bg-dim" />
          Not connected yet
        </p>
      </Card>
    </div>
  )
}
