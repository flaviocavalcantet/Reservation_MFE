import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ReservationCreateForm from '../ReservationCreateForm.vue'
import type { CreateReservationRequest } from '../../types/reservation'

describe('ReservationCreateForm', () => {
  it('disables the submit button when no customer id is set', () => {
    const wrapper = mount(ReservationCreateForm, {
      props: { customerId: '', loading: false, error: null },
    })

    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })

  it('disables the submit button while loading', () => {
    const wrapper = mount(ReservationCreateForm, {
      props: { customerId: '550e8400-e29b-41d4-a716-446655440000', loading: true, error: null },
    })

    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })

  it('keeps submit disabled until a customer id and both dates are set', async () => {
    const wrapper = mount(ReservationCreateForm, {
      props: { customerId: '550e8400-e29b-41d4-a716-446655440000', loading: false, error: null },
    })

    // Customer id present but no dates yet -> still disabled.
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()

    const inputs = wrapper.findAll('input')
    await inputs[0]!.setValue('2026-03-01T10:00')
    // Only the start date filled -> still disabled.
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()

    await inputs[1]!.setValue('2026-03-05T10:00')
    // Both dates filled -> enabled.
    expect(wrapper.find('button').attributes('disabled')).toBeUndefined()
  })

  it('emits submit with the customer id and ISO date strings on submit', async () => {
    const wrapper = mount(ReservationCreateForm, {
      props: { customerId: '550e8400-e29b-41d4-a716-446655440000', loading: false, error: null },
    })

    const inputs = wrapper.findAll('input')
    await inputs[0]!.setValue('2026-03-01T10:00')
    await inputs[1]!.setValue('2026-03-05T10:00')

    await wrapper.find('form').trigger('submit')

    const emitted = wrapper.emitted('submit')
    expect(emitted).toHaveLength(1)

    const payload = emitted![0]![0] as CreateReservationRequest
    expect(payload.customerId).toBe('550e8400-e29b-41d4-a716-446655440000')
    expect(new Date(payload.startDate).toString()).not.toBe('Invalid Date')
    expect(new Date(payload.endDate).toString()).not.toBe('Invalid Date')
  })

  it('does not emit submit when dates are missing', async () => {
    const wrapper = mount(ReservationCreateForm, {
      props: { customerId: '550e8400-e29b-41d4-a716-446655440000', loading: false, error: null },
    })

    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('submit')).toBeUndefined()
  })

  it('shows the error message when provided', () => {
    const wrapper = mount(ReservationCreateForm, {
      props: {
        customerId: '550e8400-e29b-41d4-a716-446655440000',
        loading: false,
        error: 'Reservation start date must be at least 1 day in the future',
      },
    })

    expect(wrapper.text()).toContain('Reservation start date must be at least 1 day in the future')
  })
})
