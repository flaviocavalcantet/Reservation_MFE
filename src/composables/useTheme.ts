import { computed, readonly, ref } from 'vue'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'reservation-mfe.theme'

// Module-level state so the toggle and the rest of the app share one source of
// truth. The theme is applied as `data-theme` on <html>, where the dark token
// overrides in style.css take effect.
const theme = ref<Theme>('light')
let initialized = false

function resolveInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'

  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') return stored

  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light'
}

function apply(value: Theme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', value)
  }
}

function ensureInitialized(): void {
  if (initialized) return
  initialized = true
  theme.value = resolveInitialTheme()
  apply(theme.value)
}

/**
 * Light/dark theme state. The chosen theme is persisted to localStorage and
 * applied to the document root; if the user has never chosen, it follows the OS
 * `prefers-color-scheme`.
 */
export function useTheme() {
  ensureInitialized()

  function setTheme(value: Theme): void {
    theme.value = value
    apply(value)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, value)
    }
  }

  function toggle(): void {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  return {
    theme: readonly(theme),
    isDark: computed(() => theme.value === 'dark'),
    setTheme,
    toggle,
  }
}
