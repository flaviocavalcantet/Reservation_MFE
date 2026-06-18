import type { LoginResponse } from '../types/auth'

/**
 * Persistence for the username/password (custom-JWT) session.
 *
 * Stored in **sessionStorage** - scoped to the tab and cleared when it closes.
 * Both the short-lived access token and the long-lived refresh token are kept,
 * along with the access token's expiry, so an expired access token can be
 * silently exchanged via POST /api/v1/auth/refresh without re-prompting.
 *
 * Note: the refresh token is sensitive; the most secure setup would keep it in
 * an HttpOnly cookie behind a backend-for-frontend. This SPA has no BFF and the
 * API returns the token in the response body, so it lives in sessionStorage -
 * consistent with how the access token is stored.
 */
const KEY = 'reservation-mfe.session'

// Treat the access token as expired slightly early to avoid sending one that
// lapses in-flight.
const EXPIRY_SKEW_SECONDS = 10

export interface StoredSession {
  accessToken: string
  accessTokenExpiresAt: number
  refreshToken: string
  userId: string
  email: string
  roles: string[]
}

function storage(): Storage | null {
  return typeof sessionStorage !== 'undefined' ? sessionStorage : null
}

/** Whether a session entry exists at all (ignores access-token expiry). */
export function hasSession(): boolean {
  return storage()?.getItem(KEY) != null
}

/**
 * The full stored session (identity + tokens), independent of access-token
 * expiry. Clears and returns null only when the entry is missing or malformed.
 */
export function getStoredSession(): StoredSession | null {
  const raw = storage()?.getItem(KEY)
  if (!raw) return null

  try {
    const session = JSON.parse(raw) as StoredSession
    if (
      !session.accessToken ||
      !session.refreshToken ||
      typeof session.accessTokenExpiresAt !== 'number'
    ) {
      clear()
      return null
    }
    return session
  } catch {
    clear()
    return null
  }
}

/** The access token if it hasn't expired yet, otherwise null (keeps the session). */
export function getValidAccessToken(): string | null {
  const session = getStoredSession()
  if (!session) return null
  return Date.now() < session.accessTokenExpiresAt ? session.accessToken : null
}

/** The refresh token of the stored session, or null. */
export function getRefreshToken(): string | null {
  return getStoredSession()?.refreshToken ?? null
}

/** Persists a session derived from a login/register/refresh response. */
export function saveSession(response: LoginResponse): StoredSession {
  const session: StoredSession = {
    accessToken: response.accessToken,
    accessTokenExpiresAt: Date.now() + Math.max(0, response.expiresIn - EXPIRY_SKEW_SECONDS) * 1000,
    refreshToken: response.refreshToken,
    userId: response.userId,
    email: response.email,
    roles: response.roles,
  }
  storage()?.setItem(KEY, JSON.stringify(session))
  return session
}

export function clear(): void {
  storage()?.removeItem(KEY)
}
