import { getTelegramWebApp } from './telegram'

export type Theme = 'light' | 'dark'
export type ThemePreference = 'system' | 'light' | 'dark'

// Визначаємо тему Telegram або системи
export function getSystemTheme(): Theme {
  const telegram = getTelegramWebApp()

  if (telegram?.initData) {
    return telegram.colorScheme === 'dark' ? 'dark' : 'light'
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

// Застосовуємо тему до HTML
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
}