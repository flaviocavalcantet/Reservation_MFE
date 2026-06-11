import { createAuth0Client, type Auth0Client } from '@auth0/auth0-spa-js'

let auth0ClientPromise: Promise<Auth0Client> | null = null

/**
 * Lazily creates a single shared Auth0 SPA client (Authorization Code + PKCE).
 * Shared across composable instances so all parts of the app see the same auth state.
 */
export function getAuth0Client(): Promise<Auth0Client> {
  if (!auth0ClientPromise) {
    auth0ClientPromise = createAuth0Client({
      domain: import.meta.env.VITE_AUTH0_DOMAIN,
      clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
      authorizationParams: {
        redirect_uri: import.meta.env.VITE_AUTH0_REDIRECT_URI,
        audience: import.meta.env.VITE_AUTH0_AUDIENCE,
      },
      cacheLocation: 'localstorage',
      useRefreshTokens: true,
    })
  }

  return auth0ClientPromise
}

/** Test-only hook to reset the cached client between test cases. */
export function __resetAuth0Client(): void {
  auth0ClientPromise = null
}
