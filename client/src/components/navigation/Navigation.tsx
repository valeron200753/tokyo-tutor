
import './Navigation.css'

export type Page =
  | 'home'
  | 'schedule'
  | 'lessons'
  | 'tasks'
  | 'profile'

interface NavigationProps {
  activePage: Page
  onNavigate: (page: Page) => void
}

const navigationItems: {
  id: Page
  label: string
}[] = [
  { id: 'home', label: 'Головна' },
  { id: 'schedule', label: 'Розклад' },
  { id: 'lessons', label: 'Уроки' },
  { id: 'tasks', label: 'Завдання' },
  { id: 'profile', label: 'Профіль' },
]

function NavigationIcon({ name }: { name: Page }) {
  const common = {
    width: 21,
    height: 21,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (name) {
    case 'home':
      return (
        <svg {...common}>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v12h14V9" />
          <path d="M9 21v-7h6v7" />
        </svg>
      )

    case 'schedule':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
          <path d="M8 14h3M8 17h3M15 14h1" />
        </svg>
      )

    case 'lessons':
      return (
        <svg {...common}>
          <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z" />
          <path d="M4 4.5v17M8 7h8M8 11h8" />
        </svg>
      )

    case 'tasks':
      return (
        <svg {...common}>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="m8 10 2 2 4-4M8 16h8" />
        </svg>
      )

    case 'profile':
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      )
  }
}

function Navigation({
  activePage,
  onNavigate,
}: NavigationProps) {
  return (
    <nav className="navigation" aria-label="Основна навігація">
      {navigationItems.map((item) => (
        <button
          key={item.id}
          className={
            activePage === item.id
              ? 'navigation-item active'
              : 'navigation-item'
          }
          onClick={() => onNavigate(item.id)}
          aria-current={activePage === item.id ? 'page' : undefined}
        >
          <span className="navigation-icon">
            <NavigationIcon name={item.id} />
          </span>

          <span className="navigation-label">
            {item.label}
          </span>
        </button>
      ))}
    </nav>
  )
}

export default Navigation
