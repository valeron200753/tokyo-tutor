
import { useEffect, useState } from 'react'
import WebApp from '@twa-dev/sdk'
import './App.css'

import {
  getSystemTheme,
  applyTheme,
  type Theme,
  type ThemePreference,
} from './utils/theme'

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

  // Визначаємо кінцеву тему
  const theme: Theme =
    preference === 'system' ? systemTheme : preference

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

      <section className="welcome">
        <p className="welcome-label">ВАШ НАВЧАЛЬНИЙ ПРОСТІР</p>

        <h1>
          Навчайся.
          <br />
          Розвивайся<span>.</span>
        </h1>

        <p className="welcome-description">
          Уроки, розклад та домашні завдання —
          усе в одному місці.
        </p>
      </section>

      <section className="dashboard">
        <div className="section-heading">
          <h2>Мій простір</h2>
          <span>01 / DASHBOARD</span>
        </div>

        <div className="dashboard-card">
          <p>НАСТУПНИЙ УРОК</p>
          <h3>Поки немає запланованих уроків</h3>
          <span>Тут з'явиться інформація про твоє заняття.</span>
        </div>
      </section>

      <footer className="footer">
        <span>TOKYO TUTOR</span>
        <span>LEARN WITH PURPOSE.</span>
      </footer>
    </main>
  )
}

export default App
