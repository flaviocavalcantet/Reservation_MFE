import { ref, readonly } from 'vue'
import type { User } from '@auth0/auth0-spa-js'
import { getAuth0Client } from './auth0-client'
import { getMe, login as apiLogin, register as apiRegister } from '../api/auth'
import {
  clear as clearJwtSession,
  getStoredSession,
  getValidAccessToken,
  saveSession,
  type StoredSession,
} from './jwtSession'
import { refreshAccessToken } from './jwtRefresh'
import { AUTH_EXPIRED_EVENT } from './authEvents'
import { useToasts } from '../composables/useToasts'
import type { CurrentUser, LoginRequest, RegisterRequest } from '../types/auth'

/** Which mechanism authenticated the current session. */
export type AuthProvider = 'auth0' | 'jwt'

// Issuer label recorded for locally-authenticated (custom JWT) sessions.
const API_ISSUER = 'ReservationAPI'

const isAuthenticated = ref(false)
const isLoading = ref(true)
const user = ref<User | null>(null)
const currentUser = ref<CurrentUser | null>(null)
const error = ref<string | null>(null)
const provider = ref<AuthProvider | null>(null)

let initialized = false

function resetState(): void {
  isAuthenticated.value = false
  user.value = null
  currentUser.value = null
  provider.value = null
}

/** Mark the app authenticated via a local (username/password) session. */
function applyJwtSession(session: Pick<StoredSession, 'userId' | 'email' | 'roles'>): void {
  provider.value = 'jwt'
  isAuthenticated.value = true
  user.value = null
  currentUser.value = {
    userId: session.userId,
    email: session.email,
    roles: session.roles,
    issuer: API_ISSUER,
  }
}

// A stored JWT was rejected by the API (expired). Drop the session so the shell
// returns to the login screen. Only affects local sessions; Auth0 keeps its own
// silent refresh.
if (typeof window !== 'undefined') {
  window.addEventListener(AUTH_EXPIRED_EVENT, () => {
    if (provider.value !== 'jwt') return
    resetState()
    useToasts().info('Your session expired. Please sign in again.')
  })
}

/**
 * Authentication composable supporting two mechanisms behind one surface:
 * Auth0 (Authorization Code + PKCE) and a local username/password session
 * (custom JWT). State is module-level so every consumer shares it.
 */
export function useAuth() {
  async function loadCurrentUser(): Promise<void> {
    try {
      currentUser.value = await getMe()
    } catch {
      currentUser.value = null
    }
  }

  /**
   * Initializes auth: restores a local JWT session if one is stored, otherwise
   * completes any Auth0 redirect and loads the Auth0 session. Safe to call
   * multiple times - only runs once.
   */
  async function initAuth(): Promise<void> {
    if (initialized) return
    initialized = true

    try {
      const query = window.location.search
      const isRedirectCallback = query.includes('code=') && query.includes('state=')

      // Prefer an existing local session, unless we're completing an Auth0
      // redirect (which must be handled by the Auth0 client). An expired access
      // token is fine here - the httpClient refreshes it on the first request.
      const session = isRedirectCallback ? null : getStoredSession()
      if (session) {
        applyJwtSession(session)
        return
      }

      const client = await getAuth0Client()

      if (isRedirectCallback) {
        await client.handleRedirectCallback()
        window.history.replaceState({}, document.title, window.location.pathname)
      }

      isAuthenticated.value = await client.isAuthenticated()
      if (isAuthenticated.value) {
        provider.value = 'auth0'
        user.value = (await client.getUser()) ?? null
        await loadCurrentUser()
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to initialize authentication'
    } finally {
      isLoading.value = false
    }
  }

  /** Redirects to Auth0's hosted login page (Authorization Code + PKCE). */
  async function login(): Promise<void> {
    const client = await getAuth0Client()
    await client.loginWithRedirect()
  }

  /** Username/password sign-in via POST /api/v1/auth/login. Throws on failure. */
  async function loginWithPassword(payload: LoginRequest): Promise<void> {
    error.value = null
    const response = await apiLogin(payload)
    saveSession(response)
    applyJwtSession(response)
  }

  /** Account registration via POST /api/v1/auth/register (auto sign-in). Throws on failure. */
  async function register(payload: RegisterRequest): Promise<void> {
    error.value = null
    const response = await apiRegister(payload)
    saveSession(response)
    applyJwtSession(response)
  }

  /** Logs out of whichever mechanism is active and clears local state. */
  async function logout(): Promise<void> {
    const wasJwt = provider.value === 'jwt'
    clearJwtSession()

    if (wasJwt) {
      resetState()
      return
    }

    const client = await getAuth0Client()
    await client.logout({
      logoutParams: { returnTo: import.meta.env.VITE_AUTH0_REDIRECT_URI },
    })
    resetState()
  }

  /** Returns a valid access token for the active session, refreshing if needed, or null. */
  async function getAccessToken(): Promise<string | null> {
    if (getStoredSession()) {
      return getValidAccessToken() ?? (await refreshAccessToken())
    }

    const client = await getAuth0Client()
    return client.getTokenSilently()
  }

  return {
    isAuthenticated: readonly(isAuthenticated),
    isLoading: readonly(isLoading),
    user: readonly(user),
    currentUser: readonly(currentUser),
    error: readonly(error),
    provider: readonly(provider),
    initAuth,
    login,
    loginWithPassword,
    register,
    logout,
    getAccessToken,
  }
}
