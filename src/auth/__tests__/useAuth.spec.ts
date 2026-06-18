import { describe, expect, it, vi, beforeEach } from 'vitest'
import type { Auth0Client } from '@auth0/auth0-spa-js'

const mockClient = {
  isAuthenticated: vi.fn(),
  getUser: vi.fn(),
  handleRedirectCallback: vi.fn(),
  loginWithRedirect: vi.fn(),
  logout: vi.fn(),
  getTokenSilently: vi.fn(),
}

vi.mock('../auth0-client', () => ({
  getAuth0Client: vi.fn(async () => mockClient as unknown as Auth0Client),
}))

const getMe = vi.fn()
const apiLogin = vi.fn()
const apiRegister = vi.fn()

vi.mock('../../api/auth', () => ({
  getMe: (...args: unknown[]) => getMe(...args),
  login: (...args: unknown[]) => apiLogin(...args),
  register: (...args: unknown[]) => apiRegister(...args),
}))

describe('useAuth', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    sessionStorage.clear()
    mockClient.handleRedirectCallback.mockResolvedValue(undefined)
    mockClient.loginWithRedirect.mockResolvedValue(undefined)
    mockClient.logout.mockResolvedValue(undefined)
    getMe.mockResolvedValue({ userId: '550e8400-e29b-41d4-a716-446655440000', email: null, roles: [], issuer: 'ReservationAPI' })
    window.history.replaceState({}, '', '/')
  })

  it('starts in a loading state and resolves to unauthenticated', async () => {
    mockClient.isAuthenticated.mockResolvedValue(false)

    const { useAuth } = await import('../useAuth')
    const { isAuthenticated, isLoading, user, currentUser, initAuth } = useAuth()

    expect(isLoading.value).toBe(true)

    await initAuth()

    expect(isAuthenticated.value).toBe(false)
    expect(user.value).toBeNull()
    expect(currentUser.value).toBeNull()
    expect(isLoading.value).toBe(false)
    expect(getMe).not.toHaveBeenCalled()
  })

  it('loads the user profile when already authenticated', async () => {
    mockClient.isAuthenticated.mockResolvedValue(true)
    mockClient.getUser.mockResolvedValue({ name: 'Ada Lovelace', email: 'ada@example.com' })

    const { useAuth } = await import('../useAuth')
    const { isAuthenticated, user, initAuth } = useAuth()

    await initAuth()

    expect(isAuthenticated.value).toBe(true)
    expect(user.value).toEqual({ name: 'Ada Lovelace', email: 'ada@example.com' })
  })

  it('loads currentUser from /api/v1/auth/me when authenticated', async () => {
    mockClient.isAuthenticated.mockResolvedValue(true)
    mockClient.getUser.mockResolvedValue({ name: 'Ada Lovelace' })

    const { useAuth } = await import('../useAuth')
    const { currentUser, initAuth } = useAuth()

    await initAuth()

    expect(getMe).toHaveBeenCalledOnce()
    expect(currentUser.value).toEqual({
      userId: '550e8400-e29b-41d4-a716-446655440000',
      email: null,
      roles: [],
      issuer: 'ReservationAPI',
    })
  })

  it('leaves currentUser null if /api/v1/auth/me fails', async () => {
    mockClient.isAuthenticated.mockResolvedValue(true)
    mockClient.getUser.mockResolvedValue({ name: 'Ada Lovelace' })
    getMe.mockRejectedValue(new Error('network error'))

    const { useAuth } = await import('../useAuth')
    const { isAuthenticated, currentUser, error, initAuth } = useAuth()

    await initAuth()

    expect(isAuthenticated.value).toBe(true)
    expect(currentUser.value).toBeNull()
    expect(error.value).toBeNull()
  })

  it('handles the Auth0 redirect callback and cleans up the URL', async () => {
    window.history.pushState({}, '', '/?code=abc123&state=xyz')
    mockClient.isAuthenticated.mockResolvedValue(true)
    mockClient.getUser.mockResolvedValue({ name: 'Ada Lovelace' })

    const { useAuth } = await import('../useAuth')
    const { initAuth } = useAuth()

    await initAuth()

    expect(mockClient.handleRedirectCallback).toHaveBeenCalledOnce()
    expect(window.location.search).toBe('')
  })

  it('only initializes once even if called multiple times', async () => {
    mockClient.isAuthenticated.mockResolvedValue(false)

    const { useAuth } = await import('../useAuth')
    const { initAuth } = useAuth()

    await initAuth()
    await initAuth()

    expect(mockClient.isAuthenticated).toHaveBeenCalledOnce()
  })

  it('login redirects via the Auth0 client', async () => {
    const { useAuth } = await import('../useAuth')
    const { login } = useAuth()

    await login()

    expect(mockClient.loginWithRedirect).toHaveBeenCalledOnce()
  })

  it('logout clears local auth state', async () => {
    mockClient.isAuthenticated.mockResolvedValue(true)
    mockClient.getUser.mockResolvedValue({ name: 'Ada Lovelace' })

    const { useAuth } = await import('../useAuth')
    const { isAuthenticated, user, currentUser, initAuth, logout } = useAuth()

    await initAuth()
    expect(isAuthenticated.value).toBe(true)
    expect(currentUser.value).not.toBeNull()

    await logout()

    expect(mockClient.logout).toHaveBeenCalledOnce()
    expect(isAuthenticated.value).toBe(false)
    expect(user.value).toBeNull()
    expect(currentUser.value).toBeNull()
  })

  it('restores a stored JWT session on init without contacting Auth0', async () => {
    const { saveSession } = await import('../jwtSession')
    saveSession({
      accessToken: 'jwt-token',
      refreshToken: 'refresh-token',
      expiresIn: 900,
      userId: '550e8400-e29b-41d4-a716-446655440000',
      email: 'jwt@example.com',
      roles: ['User'],
    })

    const { useAuth } = await import('../useAuth')
    const { isAuthenticated, provider, currentUser, initAuth } = useAuth()

    await initAuth()

    expect(isAuthenticated.value).toBe(true)
    expect(provider.value).toBe('jwt')
    expect(currentUser.value).toMatchObject({
      userId: '550e8400-e29b-41d4-a716-446655440000',
      email: 'jwt@example.com',
      roles: ['User'],
    })
    expect(mockClient.isAuthenticated).not.toHaveBeenCalled()
  })

  it('signs in with username/password and persists the session', async () => {
    apiLogin.mockResolvedValue({
      accessToken: 'jwt-token',
      refreshToken: 'refresh-token',
      expiresIn: 900,
      userId: '550e8400-e29b-41d4-a716-446655440000',
      email: 'jwt@example.com',
      roles: ['User'],
    })

    const { useAuth } = await import('../useAuth')
    const { isAuthenticated, provider, currentUser, loginWithPassword } = useAuth()

    await loginWithPassword({ email: 'jwt@example.com', password: 'secret1' })

    expect(apiLogin).toHaveBeenCalledWith({ email: 'jwt@example.com', password: 'secret1' })
    expect(isAuthenticated.value).toBe(true)
    expect(provider.value).toBe('jwt')
    expect(currentUser.value?.userId).toBe('550e8400-e29b-41d4-a716-446655440000')

    const { getValidAccessToken, getRefreshToken } = await import('../jwtSession')
    expect(getValidAccessToken()).toBe('jwt-token')
    expect(getRefreshToken()).toBe('refresh-token')
  })
})
