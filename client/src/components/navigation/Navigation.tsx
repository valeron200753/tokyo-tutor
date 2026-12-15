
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
  icon: string
}[] = [
  { id: 'home', label: 'Головна', icon: '⌂' },
  { id: 'schedule', label: 'Розклад', icon: '▦' },
  { id: 'lessons', label: 'Уроки', icon: '▤' },
  { id: 'tasks', label: 'Завдання', icon: '✓' },
  { id: 'profile', label: 'Профіль', icon: '○' },
]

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
          <span className="navigation-icon" aria-hidden="true">
            {item.icon}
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
