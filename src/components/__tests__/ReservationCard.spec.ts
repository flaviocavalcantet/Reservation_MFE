import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ReservationCard from '../reservations/ReservationCard.vue'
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

describe('ReservationCard', () => {
  it('shows the status and a shortened id', () => {
    const wrapper = mount(ReservationCard, { props: { reservation: buildReservation() } })

    expect(wrapper.text()).toContain('Created')
    expect(wrapper.text()).toContain('#660f9511')
  })

  it('emits confirm and cancel for a Created reservation', async () => {
    const wrapper = mount(ReservationCard, {
      props: { reservation: buildReservation({ status: 'Created' }) },
    })

    const buttons = wrapper.findAll('button')
    await buttons.find((b) => b.text() === 'Confirm')!.trigger('click')
    await buttons.find((b) => b.text() === 'Cancel')!.trigger('click')

    expect(wrapper.emitted('confirm')).toHaveLength(1)
    expect(wrapper.emitted('cancel')).toHaveLength(1)
  })

  it('hides the Confirm action for a Confirmed reservation', () => {
    const wrapper = mount(ReservationCard, {
      props: { reservation: buildReservation({ status: 'Confirmed' }) },
    })

    const labels = wrapper.findAll('button').map((b) => b.text())
    expect(labels).not.toContain('Confirm')
    expect(labels).toContain('Cancel')
  })

  it('renders no actions for a Cancelled reservation', () => {
    const wrapper = mount(ReservationCard, {
      props: { reservation: buildReservation({ status: 'Cancelled' }) },
    })

    expect(wrapper.findAll('button')).toHaveLength(0)
  })

  it('renders no actions in readonly mode', () => {
    const wrapper = mount(ReservationCard, {
      props: { reservation: buildReservation({ status: 'Created' }), readonly: true },
    })

    expect(wrapper.findAll('button')).toHaveLength(0)
  })
})
