import type { ReactNode } from 'react'

type CardProps = {
  title: string
  children: ReactNode
}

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
