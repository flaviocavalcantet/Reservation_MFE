import axios, { type InternalAxiosRequestConfig } from 'axios'
import { getValidAccessToken, hasSession } from '../auth/jwtSession'
import { refreshAccessToken } from '../auth/jwtRefresh'
import { getAuth0Client } from '../auth/auth0-client'

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

/**
 * Resolves the bearer token for the active session. A local username/password
 * (JWT) session takes precedence: if its access token has expired it's silently
 * refreshed. Otherwise we fall back to Auth0, guarded so a JWT-only setup (no
 * Auth0 config) never fails here.
 */
async function resolveAccessToken(): Promise<string | null> {
  if (hasSession()) {
    return getValidAccessToken() ?? (await refreshAccessToken())
  }

  try {
    const client = await getAuth0Client()
    if (await client.isAuthenticated()) {
      return await client.getTokenSilently()
    }
  } catch {
    // Auth0 not configured / unavailable - proceed unauthenticated.
  }

  return null
}

httpClient.interceptors.request.use(async (config) => {
  const token = await resolveAccessToken()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

// Safety net: if the API still rejects a JWT request with 401 (e.g. clock skew
// or a token revoked server-side), refresh once and retry the original request.
// A failed refresh clears the session and emits the expiry event (see jwtRefresh),
// so useAuth returns the user to the login screen.
httpClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const config = error.config as RetriableConfig | undefined
      if (error.response?.status === 401 && hasSession() && config && !config._retry) {
        config._retry = true
        const token = await refreshAccessToken()
        if (token) {
          return httpClient.request(config)
        }
      }
    }
    return Promise.reject(error)
  },
)
