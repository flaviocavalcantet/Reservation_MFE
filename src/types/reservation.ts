export type ReservationStatus = 'Created' | 'Confirmed' | 'Cancelled'

export interface Reservation {
  id: string
  customerId: string
  startDate: string
  endDate: string
  status: ReservationStatus
  createdAt: string
  modifiedAt: string | null
}

export interface CreateReservationRequest {
  customerId: string
  startDate: string
  endDate: string
}

export interface CancelReservationRequest {
  reason?: string
}

export interface ReservationOperationResult {
  success: boolean
  reservationId: string | null
  status: ReservationStatus | null
  errorMessage: string | null
}
