import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ReservationList from '../ReservationList.vue'
import type { Reservation } from '../../types/reservation'

function buildReservation(overrides: Partial<Reservation> = {}): Reservation {
  return {
    id: '660f9511-f40c-52e5-b827-557766551111',
    customerId: '550e8400-e29b-41d4-a716-446655440000',
    startDate: '2026-02-15T14:00:00Z',
    endDate: '2026-02-20T10:00:00Z',
    status: 'Created',
    createdAt: '2026-01-08T09:00:00Z',
    modifiedAt: null,
    ...overrides,
  }
}

describe('ReservationList', () => {
  it('shows a loading indicator while loading', () => {
    const wrapper = mount(ReservationList, {
      props: { reservations: [], loading: true, error: null },
    })

    expect(wrapper.find('[data-testid="loading"]').exists()).toBe(true)
  })

  it('shows the error message when present', () => {
    const wrapper = mount(ReservationList, {
      props: { reservations: [], loading: false, error: 'Failed to load reservations' },
    })

    expect(wrapper.text()).toContain('Failed to load reservations')
  })

  it('shows an empty state when there are no reservations', () => {
    const wrapper = mount(ReservationList, {
      props: { reservations: [], loading: false, error: null },
    })

    expect(wrapper.text()).toContain('No reservations found.')
  })

  it('renders Created reservations with a Confirm action and emits confirm on click', async () => {
    const reservation = buildReservation({ status: 'Created' })
    const wrapper = mount(ReservationList, {
      props: { reservations: [reservation], loading: false, error: null },
    })

    expect(wrapper.text()).toContain('Created')

    const confirmButton = wrapper.findAll('button').find((b) => b.text() === 'Confirm')
    expect(confirmButton).toBeDefined()

    await confirmButton!.trigger('click')

    expect(wrapper.emitted('confirm')).toEqual([[reservation.id]])
  })

  it('hides Confirm for Confirmed reservations but allows Cancel', async () => {
    const reservation = buildReservation({ status: 'Confirmed' })
    const wrapper = mount(ReservationList, {
      props: { reservations: [reservation], loading: false, error: null },
    })

    const buttons = wrapper.findAll('button')
    expect(buttons.find((b) => b.text() === 'Confirm')).toBeUndefined()

    const cancelButton = buttons.find((b) => b.text() === 'Cancel')
    expect(cancelButton).toBeDefined()

    await cancelButton!.trigger('click')

    expect(wrapper.emitted('cancel')).toEqual([[reservation.id]])
  })

  it('hides all actions for Cancelled reservations', () => {
    const reservation = buildReservation({ status: 'Cancelled' })
    const wrapper = mount(ReservationList, {
      props: { reservations: [reservation], loading: false, error: null },
    })

    expect(wrapper.findAll('button')).toHaveLength(0)
  })
})
