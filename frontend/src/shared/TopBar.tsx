type NavItem = {
  label: string
  href: string
  enabled: boolean
}

// Pages come online milestone by milestone (docs/architecture.md, section 10.1).
const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/', enabled: true },
  { label: 'Calculator', href: '/calculator', enabled: false },
  { label: 'Portfolio', href: '/portfolio', enabled: false },
  { label: 'Watchlist', href: '/watchlist', enabled: false },
]

type TopBarProps = {
  activeHref: string
}

export function TopBar({ activeHref }: TopBarProps) {
  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex h-11 max-w-7xl items-center gap-6 px-4">
        <span className="font-semibold tracking-tight text-fg">Lydara</span>

        <nav aria-label="Main">
          <ul className="flex h-11 items-stretch gap-4">
            {NAV_ITEMS.map((item) => (
              <li key={item.href} className="flex">
                <NavLink item={item} active={item.href === activeHref} />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const base = 'flex items-center border-b-2 text-xs font-medium'

  if (!item.enabled) {
    return (
      <span
        aria-disabled="true"
        title="Coming soon"
        className={`${base} cursor-not-allowed border-transparent text-dim`}
      >
        {item.label}
      </span>
    )
  }

  if (active) {
    return (
      <a href={item.href} aria-current="page" className={`${base} border-gold text-gold`}>
        {item.label}
      </a>
    )
  }

  return (
    <a href={item.href} className={`${base} border-transparent text-muted hover:text-fg`}>
      {item.label}
    </a>
  )
}
