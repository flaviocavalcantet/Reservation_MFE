import { ref } from 'vue'
import axios from 'axios'
import {
  cancelReservation as apiCancelReservation,
  confirmReservation as apiConfirmReservation,
  createReservation as apiCreateReservation,
  getReservations as apiGetReservations,
} from '../api/reservations'
import type {
  CreateReservationRequest,
  Reservation,
  ReservationOperationResult,
} from '../types/reservation'

function extractErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { errorMessage?: string; error?: string } | undefined
    return data?.errorMessage ?? data?.error ?? err.message
  }
  return err instanceof Error ? err.message : fallback
}

/**
 * Manages the reservation list and the create/confirm/cancel mutations for
 * a given customer, keeping local state in sync with the API responses.
 */
export function useReservations() {
  const reservations = ref<Reservation[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchReservations(customerId: string): Promise<void> {
    loading.value = true
    error.value = null

    try {
      reservations.value = await apiGetReservations(customerId)
    } catch (err) {
      error.value = extractErrorMessage(err, 'Failed to load reservations')
    } finally {
      loading.value = false
    }
  }

  async function createReservation(
    payload: CreateReservationRequest,
  ): Promise<ReservationOperationResult | null> {
    loading.value = true
    error.value = null

    try {
      const result = await apiCreateReservation(payload)

      if (result.success) {
        await fetchReservations(payload.customerId)
      } else {
        error.value = result.errorMessage ?? 'Failed to create reservation'
      }

      return result
    } catch (err) {
      error.value = extractErrorMessage(err, 'Failed to create reservation')
      return null
    } finally {
      loading.value = false
    }
  }

  async function confirmReservation(id: string): Promise<ReservationOperationResult | null> {
    error.value = null

    try {
      const result = await apiConfirmReservation(id)

      if (result.success && result.status) {
        applyStatus(id, result.status)
      } else {
        error.value = result.errorMessage ?? 'Failed to confirm reservation'
      }

      return result
    } catch (err) {
      error.value = extractErrorMessage(err, 'Failed to confirm reservation')
      return null
    }
  }

  async function cancelReservation(
    id: string,
    reason?: string,
  ): Promise<ReservationOperationResult | null> {
    error.value = null

    try {
      const result = await apiCancelReservation(id, { reason })

      if (result.success && result.status) {
        applyStatus(id, result.status)
      } else {
        error.value = result.errorMessage ?? 'Failed to cancel reservation'
      }

      return result
    } catch (err) {
      error.value = extractErrorMessage(err, 'Failed to cancel reservation')
      return null
    }
  }

  function applyStatus(id: string, status: Reservation['status']): void {
    const reservation = reservations.value.find((r) => r.id === id)
    if (reservation) {
      reservation.status = status
    }
  }

  return {
    reservations,
    loading,
    error,
    fetchReservations,
    createReservation,
    confirmReservation,
    cancelReservation,
  }
}
