import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusBadge from '../ui/StatusBadge.vue'

describe('StatusBadge', () => {
  it('renders the status label', () => {
    const wrapper = mount(StatusBadge, { props: { status: 'Confirmed' } })
    expect(wrapper.text()).toContain('Confirmed')
  })

  it('applies a status-specific modifier class', () => {
    expect(mount(StatusBadge, { props: { status: 'Created' } }).classes()).toContain('created')
    expect(mount(StatusBadge, { props: { status: 'Confirmed' } }).classes()).toContain('confirmed')
    expect(mount(StatusBadge, { props: { status: 'Cancelled' } }).classes()).toContain('cancelled')
  })
})
