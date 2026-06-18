import { beforeEach, describe, expect, it } from 'vitest'
import { useTheme } from '../useTheme'

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('applies the theme to <html> and persists it', () => {
    const { setTheme, theme } = useTheme()

    setTheme('dark')

    expect(theme.value).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(localStorage.getItem('reservation-mfe.theme')).toBe('dark')
  })

  it('toggles between light and dark', () => {
    const { setTheme, toggle, theme } = useTheme()

    setTheme('light')
    toggle()
    expect(theme.value).toBe('dark')

    toggle()
    expect(theme.value).toBe('light')
  })

  it('exposes an isDark flag that tracks the theme', () => {
    const { setTheme, isDark } = useTheme()

    setTheme('dark')
    expect(isDark.value).toBe(true)

    setTheme('light')
    expect(isDark.value).toBe(false)
  })
})
