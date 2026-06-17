import type { ReservationStatus } from './reservation'

/** Top-level views the shell can show (no router; switched via local state). */
export type ViewKey = 'dashboard' | 'reservations'

/** Status filter applied to the reservations list. */
export type StatusFilter = 'all' | ReservationStatus

/** Live counts shown next to the sidebar status filters. */
export type StatusCounts = Record<StatusFilter, number>
