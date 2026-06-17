import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ThemeToggle from '../ui/ThemeToggle.vue'
import { useTheme } from '../../composables/useTheme'

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear()
    useTheme().setTheme('light')
  })

  it('toggles the theme on click and reflects it in the aria-label', async () => {
    const wrapper = mount(ThemeToggle)
    const button = wrapper.find('button')

    expect(button.attributes('aria-label')).toBe('Switch to dark mode')

    await button.trigger('click')

    expect(useTheme().theme.value).toBe('dark')
    expect(button.attributes('aria-label')).toBe('Switch to light mode')
  })
})
