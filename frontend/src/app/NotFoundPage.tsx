import { Card } from '../shared/Card.tsx'

/** Shows a message when the address doesn't match any page. */
export function NotFoundPage() {
  return (
    <Card title="Page not found">
      <p>There's no page at this address.</p>
    </Card>
  )
}
