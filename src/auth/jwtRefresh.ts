import axios from 'axios'
import { clear as clearSession, getRefreshToken, saveSession } from './jwtSession'
import { emitAuthExpired } from './authEvents'
import type { LoginResponse } from '../types/auth'

// Bare axios (not the app's httpClient) so the refresh call never re-enters the
// interceptors that would try to refresh again.
const baseURL = import.meta.env.VITE_API_BASE_URL

let inFlight: Promise<string | null> | null = null

async function exchange(): Promise<string | null> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    clearSession()
    emitAuthExpired()
    return null
  }

  try {
    const { data } = await axios.post<LoginResponse>(
      `${baseURL}/api/v1/auth/refresh`,
      { refreshToken },
      { timeout: 10000 },
    )
    saveSession(data)
    return data.accessToken
  } catch {
    // Refresh token invalid/expired (or the API is unreachable): the local
    // session is no longer usable - drop it and surface the expiry.
    clearSession()
    emitAuthExpired()
    return null
  }
}

/**
 * Exchanges the stored refresh token for a fresh access token (and rotated
 * refresh token), persisting the new session. De-duplicated: concurrent callers
 * share one in-flight request. Resolves to the new access token, or null if the
 * exchange fails (session is cleared and an expiry event is emitted).
 */
export function refreshAccessToken(): Promise<string | null> {
  if (!inFlight) {
    inFlight = exchange().finally(() => {
      inFlight = null
    })
  }
  return inFlight
}
