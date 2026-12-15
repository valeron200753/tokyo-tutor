
import WebApp from '@twa-dev/sdk'

export type Theme = 'light' | 'dark'
export type ThemePreference = 'system' | 'light' | 'dark'

// Визначаємо тему Telegram або системи
export function getSystemTheme(): Theme {
  // Якщо застосунок відкритий у Telegram
  if (WebApp.initData) {
    return WebApp.colorScheme === 'dark' ? 'dark' : 'light'
  }

  // Якщо застосунок відкритий у браузері
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

// Застосовуємо тему до HTML
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
}
