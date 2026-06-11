import { describe, expect, it, vi, beforeEach } from 'vitest'
import { useReservations } from '../useReservations'
import * as reservationsApi from '../../api/reservations'
import type { Reservation, ReservationOperationResult } from '../../types/reservation'

vi.mock('../../api/reservations')

const mockedApi = vi.mocked(reservationsApi)

const customerId = '550e8400-e29b-41d4-a716-446655440000'

function buildReservation(overrides: Partial<Reservation> = {}): Reservation {
  return {
    id: '660f9511-f40c-52e5-b827-557766551111',
    customerId,
    startDate: '2026-02-15T14:00:00Z',
    endDate: '2026-02-20T10:00:00Z',
    status: 'Created',
    createdAt: '2026-01-08T09:00:00Z',
    modifiedAt: null,
    ...overrides,
  }
}

describe('useReservations', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('fetches reservations and updates loading state', async () => {
    const reservation = buildReservation()
    mockedApi.getReservations.mockResolvedValue([reservation])

    const { reservations, loading, error, fetchReservations } = useReservations()

    const promise = fetchReservations(customerId)
    expect(loading.value).toBe(true)

    await promise

    expect(mockedApi.getReservations).toHaveBeenCalledWith(customerId)
    expect(reservations.value).toEqual([reservation])
    expect(loading.value).toBe(false)
    expect(error.value).toBeNull()
  })

  it('sets an error message when fetching reservations fails', async () => {
    mockedApi.getReservations.mockRejectedValue(new Error('network down'))

    const { reservations, error, fetchReservations } = useReservations()
    await fetchReservations(customerId)

    expect(reservations.value).toEqual([])
    expect(error.value).toBe('network down')
  })

  it('creates a reservation and refetches the list on success', async () => {
    const result: ReservationOperationResult = {
      success: true,
      reservationId: 'new-id',
      status: 'Created',
      errorMessage: null,
    }
    mockedApi.createReservation.mockResolvedValue(result)
    mockedApi.getReservations.mockResolvedValue([buildReservation({ id: 'new-id' })])

    const { reservations, error, createReservation } = useReservations()

    const payload = {
      customerId,
      startDate: '2026-02-15T14:00:00.000Z',
      endDate: '2026-02-20T10:00:00.000Z',
    }
    const returned = await createReservation(payload)

    expect(mockedApi.createReservation).toHaveBeenCalledWith(payload)
    expect(mockedApi.getReservations).toHaveBeenCalledWith(customerId)
    expect(returned).toEqual(result)
    expect(reservations.value).toHaveLength(1)
    expect(error.value).toBeNull()
  })

  it('sets an error message when reservation creation is rejected by the API', async () => {
    const result: ReservationOperationResult = {
      success: false,
      reservationId: null,
      status: null,
      errorMessage: 'Reservation start date must be at least 1 day in the future',
    }
    mockedApi.createReservation.mockResolvedValue(result)

    const { error, createReservation } = useReservations()
    const returned = await createReservation({
      customerId,
      startDate: '2026-02-15T14:00:00.000Z',
      endDate: '2026-02-20T10:00:00.000Z',
    })

    expect(returned).toEqual(result)
    expect(error.value).toBe('Reservation start date must be at least 1 day in the future')
    expect(mockedApi.getReservations).not.toHaveBeenCalled()
  })

  it('confirms a reservation and updates its status locally', async () => {
    const reservation = buildReservation({ status: 'Created' })
    mockedApi.getReservations.mockResolvedValue([reservation])
    mockedApi.confirmReservation.mockResolvedValue({
      success: true,
      reservationId: reservation.id,
      status: 'Confirmed',
      errorMessage: null,
    })

    const { reservations, fetchReservations, confirmReservation } = useReservations()
    await fetchReservations(customerId)

    await confirmReservation(reservation.id)

    expect(mockedApi.confirmReservation).toHaveBeenCalledWith(reservation.id)
    expect(reservations.value[0]?.status).toBe('Confirmed')
  })

  it('cancels a reservation and updates its status locally', async () => {
    const reservation = buildReservation({ status: 'Confirmed' })
    mockedApi.getReservations.mockResolvedValue([reservation])
    mockedApi.cancelReservation.mockResolvedValue({
      success: true,
      reservationId: reservation.id,
      status: 'Cancelled',
      errorMessage: null,
    })

    const { reservations, fetchReservations, cancelReservation } = useReservations()
    await fetchReservations(customerId)

    await cancelReservation(reservation.id, 'Guest requested cancellation')

    expect(mockedApi.cancelReservation).toHaveBeenCalledWith(reservation.id, {
      reason: 'Guest requested cancellation',
    })
    expect(reservations.value[0]?.status).toBe('Cancelled')
  })
})
