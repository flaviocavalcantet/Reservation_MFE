import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ReservationsView from '../ReservationsView.vue'
import type { Reservation } from '../../types/reservation'

function buildReservation(id: string, overrides: Partial<Reservation> = {}): Reservation {
  return {
    id,
    customerId: '550e8400-e29b-41d4-a716-446655440000',
    startDate: '2026-02-15T14:00:00Z',
    endDate: '2026-02-20T10:00:00Z',
    status: 'Created',
    createdAt: '2026-01-08T09:00:00Z',
    modifiedAt: null,
    ...overrides,
  }
}

const reservations: Reservation[] = [
  buildReservation('11111111-1111-1111-1111-111111111111', { status: 'Created' }),
  buildReservation('22222222-2222-2222-2222-222222222222', { status: 'Confirmed' }),
  buildReservation('33333333-3333-3333-3333-333333333333', { status: 'Cancelled' }),
]

function mountView(statusFilter: 'all' | Reservation['status'] = 'all') {
  return mount(ReservationsView, {
    props: { reservations, loading: false, error: null, statusFilter },
  })
}

describe('ReservationsView', () => {
  it('renders every reservation when the filter is "all"', () => {
    const wrapper = mountView('all')
    expect(wrapper.findAll('.reservation-item')).toHaveLength(3)
  })

  it('filters the list by the active status', () => {
    const wrapper = mountView('Confirmed')
    const items = wrapper.findAll('.reservation-item')
    expect(items).toHaveLength(1)
    expect(items[0]!.text()).toContain('Confirmed')
  })

  it('filters by the search query', async () => {
    const wrapper = mountView('all')
    await wrapper.find('input[type="search"]').setValue('22222222')
    expect(wrapper.findAll('.reservation-item')).toHaveLength(1)
  })

  it('shows a no-matches state when filters exclude everything', () => {
    const onlyCreated = [reservations[0]!]
    const wrapper = mount(ReservationsView, {
      props: { reservations: onlyCreated, loading: false, error: null, statusFilter: 'Cancelled' },
    })
    expect(wrapper.text()).toContain('No matching reservations')
  })

  it('emits update:statusFilter when a status tab is clicked', async () => {
    const wrapper = mountView('all')
    await wrapper.findAll('.tab').find((b) => b.text() === 'Confirmed')!.trigger('click')
    expect(wrapper.emitted('update:statusFilter')).toEqual([['Confirmed']])
  })
})
