/**
 * Small, dependency-free auth event channel. Lives in its own module so both
 * the httpClient/refresh layer and useAuth can share it without an import cycle.
 */

/** Dispatched when the local (JWT) session can no longer be used (refresh failed). */
export const AUTH_EXPIRED_EVENT = 'reservation-mfe:auth-expired'

export function emitAuthExpired(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT))
  }
}
