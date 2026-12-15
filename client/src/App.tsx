import { useEffect, useRef, useState } from 'react'
import WebApp from '@twa-dev/sdk'
import './App.css'
import HomePage from './pages/HomePage'
import SchedulePage from './pages/SchedulePage'
import LessonsPage from './pages/LessonsPage'
import TasksPage from './pages/TasksPage'
import ProfilePage from './pages/ProfilePage'
import Navigation, {
  type Page,
} from './components/navigation/Navigation'

import {
  getSystemTheme,
  applyTheme,
  type Theme,
  type ThemePreference,
} from './utils/theme'

import {
  authenticateUser,
  type User,
} from './services/users'
function getInitialPreference(): ThemePreference {
  const saved = localStorage.getItem('tokyo-tutor-theme')

  if (saved === 'light' || saved === 'dark' || saved === 'system') {
    return saved
  }

  return 'system'
}

function App() {
  const [preference, setPreference] = useState<ThemePreference>(
    getInitialPreference
  )

  const [systemTheme, setSystemTheme] = useState<Theme>(getSystemTheme)

  const [activePage, setActivePage] = useState<Page>('home')

  const [user, setUser] = useState<User | null>(null)

const [authLoading, setAuthLoading] = useState(true)

const [authError, setAuthError] = useState<string | null>(null)

const authStarted = useRef(false)
  // Визначаємо кінцеву тему
  const theme: Theme =
    preference === 'system' ? systemTheme : preference


    useEffect(() => {
  if (authStarted.current) return

  authStarted.current = true

  const initData = WebApp.initData

  if (!initData) {
    setAuthLoading(false)
    return
  }

  authenticateUser(initData)
    .then((authenticatedUser) => {
      setUser(authenticatedUser)
    })
    .catch((error: unknown) => {
      console.error('Authentication error:', error)

      setAuthError(
        error instanceof Error
          ? error.message
          : 'Не вдалося авторизувати користувача'
      )
    })
    .finally(() => {
      setAuthLoading(false)
    })
}, [])
  // Застосовуємо тему
  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  // Зберігаємо вибір користувача
  useEffect(() => {
    localStorage.setItem('tokyo-tutor-theme', preference)
  }, [preference])

  // Відстежуємо зміни системної теми
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)'
    )

    const updateSystemTheme = () => {
      setSystemTheme(getSystemTheme())
    }

    mediaQuery.addEventListener('change', updateSystemTheme)

    // Підписуємося на зміни теми Telegram, якщо SDK підтримує подію
    const canListenTelegram =
      typeof WebApp.onEvent === 'function'

    if (canListenTelegram) {
      WebApp.onEvent('themeChanged', updateSystemTheme)
    }

    return () => {
      mediaQuery.removeEventListener('change', updateSystemTheme)

      if (
        canListenTelegram &&
        typeof WebApp.offEvent === 'function'
      ) {
        WebApp.offEvent('themeChanged', updateSystemTheme)
      }
    }
  }, [])

  return (
    <main className="app">
      <header className="header">
        <div className="logo">
          TOKYO<span>.</span>TUTOR
        </div>

        <div className="header-actions">

<div className="theme-switcher" aria-label="Вибір теми">
  <button
    className={preference === 'system' ? 'theme-option active' : 'theme-option'}
    onClick={() => setPreference('system')}
    title="Автоматична тема"
    aria-label="Автоматична тема"
    aria-pressed={preference === 'system'}
  >
    <span className="theme-icon">◐</span>
    <span>Авто</span>
  </button>

  <button
    className={preference === 'light' ? 'theme-option active' : 'theme-option'}
    onClick={() => setPreference('light')}
    title="Світла тема"
    aria-label="Світла тема"
    aria-pressed={preference === 'light'}
  >
    <span className="theme-icon">☀</span>
    <span>Світла</span>
  </button>

  <button
    className={preference === 'dark' ? 'theme-option active' : 'theme-option'}
    onClick={() => setPreference('dark')}
    title="Темна тема"
    aria-label="Темна тема"
    aria-pressed={preference === 'dark'}
  >
    <span className="theme-icon">☾</span>
    <span>Темна</span>
  </button>
</div>

          <div className="profile">
            <span className="profile-status"></span>
            Навчальний простір
          </div>
        </div>
      </header>

          <Navigation
      activePage={activePage}
      onNavigate={setActivePage}
    />





{activePage === 'home' ? (
  <HomePage />
) : activePage === 'schedule' ? (
  <SchedulePage />
) : activePage === 'lessons' ? (
  <LessonsPage />
) : activePage === 'tasks' ? (
  <TasksPage />
) : (
   <ProfilePage
    user={user}
    loading={authLoading}
    error={authError}
  />
)}




      <footer className="footer">
        <span>TOKYO TUTOR</span>
        <span>LEARN WITH PURPOSE.</span>
      </footer>
    </main>
  )
}

export default App
