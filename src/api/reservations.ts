import { httpClient } from './httpClient'
import type {
  CancelReservationRequest,
  CreateReservationRequest,
  Reservation,
  ReservationOperationResult,
} from '../types/reservation'

const BASE_PATH = '/api/v1/reservations'

/** GET /api/v1/reservations?customerId={customerId} */
export async function getReservations(customerId: string): Promise<Reservation[]> {
  const response = await httpClient.get<Reservation[]>(BASE_PATH, {
    params: { customerId },
  })
  return response.data
}

/** POST /api/v1/reservations */
export async function createReservation(
  payload: CreateReservationRequest,
): Promise<ReservationOperationResult> {
  const response = await httpClient.post<ReservationOperationResult>(BASE_PATH, payload)
  return response.data
}

/** POST /api/v1/reservations/{id}/confirm */
export async function confirmReservation(id: string): Promise<ReservationOperationResult> {
  const response = await httpClient.post<ReservationOperationResult>(`${BASE_PATH}/${id}/confirm`)
  return response.data
}

/** POST /api/v1/reservations/{id}/cancel */
export async function cancelReservation(
  id: string,
  payload: CancelReservationRequest = {},
): Promise<ReservationOperationResult> {
  const response = await httpClient.post<ReservationOperationResult>(
    `${BASE_PATH}/${id}/cancel`,
    payload,
  )
  return response.data
}
