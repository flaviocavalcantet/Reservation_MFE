import { ref, readonly } from 'vue'
import type { User } from '@auth0/auth0-spa-js'
import { getAuth0Client } from './auth0-client'
import { getMe } from '../api/auth'
import type { CurrentUser } from '../types/auth'

const isAuthenticated = ref(false)
const isLoading = ref(true)
const user = ref<User | null>(null)
const currentUser = ref<CurrentUser | null>(null)
const error = ref<string | null>(null)

let initialized = false

/**
 * Composable around the Auth0 SPA client implementing the Authorization
 * Code + PKCE flow. State is shared (module-level) so every consumer sees
 * the same authentication status.
 */
export function useAuth() {
  /**
   * Initializes the Auth0 client, completes the redirect callback (if the
   * current URL contains `code`/`state` query params) and loads the user.
   * Safe to call multiple times - only runs once.
   */
  async function initAuth(): Promise<void> {
    if (initialized) return
    initialized = true

    try {
      const client = await getAuth0Client()

      const query = window.location.search
      if (query.includes('code=') && query.includes('state=')) {
        await client.handleRedirectCallback()
        window.history.replaceState({}, document.title, window.location.pathname)
      }

      isAuthenticated.value = await client.isAuthenticated()
      user.value = isAuthenticated.value ? ((await client.getUser()) ?? null) : null

      if (isAuthenticated.value) {
        try {
          currentUser.value = await getMe()
        } catch {
          currentUser.value = null
        }
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to initialize authentication'
    } finally {
      isLoading.value = false
    }
  }

  /** Redirects the browser to Auth0's hosted login page. */
  async function login(): Promise<void> {
    const client = await getAuth0Client()
    await client.loginWithRedirect()
  }

  /** Logs the user out of Auth0 and returns to the app's redirect URI. */
  async function logout(): Promise<void> {
    const client = await getAuth0Client()
    await client.logout({
      logoutParams: { returnTo: import.meta.env.VITE_AUTH0_REDIRECT_URI },
    })
    isAuthenticated.value = false
    user.value = null
    currentUser.value = null
  }

  /** Returns a valid access token, refreshing it silently if needed. */
  async function getAccessToken(): Promise<string> {
    const client = await getAuth0Client()
    return client.getTokenSilently()
  }

  return {
    isAuthenticated: readonly(isAuthenticated),
    isLoading: readonly(isLoading),
    user: readonly(user),
    currentUser: readonly(currentUser),
    error: readonly(error),
    initAuth,
    login,
    logout,
    getAccessToken,
  }
}
