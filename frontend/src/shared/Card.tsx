import type { ReactNode } from 'react'

/** The props for Card. */
type CardProps = {
  /** The heading at the top of the card. */
  title: string
  /** What goes inside the card, such as text or other components. */
  children: ReactNode
}

/**
 * Shows a box with a heading and some content.
 *
 * @param props.title - The heading at the top of the card.
 * @param props.children - What goes inside the card.
 */
export function Card({ title, children }: CardProps) {
  return (
    <section className="rounded-card border border-line bg-card">
      <h2 className="border-b border-line px-3 py-2 text-xs font-medium uppercase tracking-wide text-muted">
        {title}
      </h2>
      <div className="p-3">{children}</div>
    </section>
  )
}
