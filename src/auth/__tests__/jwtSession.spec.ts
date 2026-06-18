import { beforeEach, describe, expect, it } from 'vitest'
import {
  clear,
  getRefreshToken,
  getStoredSession,
  getValidAccessToken,
  hasSession,
  saveSession,
} from '../jwtSession'
import type { LoginResponse } from '../../types/auth'

function buildResponse(overrides: Partial<LoginResponse> = {}): LoginResponse {
  return {
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    expiresIn: 900,
    userId: '550e8400-e29b-41d4-a716-446655440000',
    email: 'jwt@example.com',
    roles: ['User'],
    ...overrides,
  }
}

describe('jwtSession', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('saves and reads back a session including the refresh token', () => {
    saveSession(buildResponse())

    expect(hasSession()).toBe(true)
    expect(getValidAccessToken()).toBe('access-token')
    expect(getRefreshToken()).toBe('refresh-token')
    expect(getStoredSession()).toMatchObject({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      userId: '550e8400-e29b-41d4-a716-446655440000',
      email: 'jwt@example.com',
      roles: ['User'],
    })
  })

  it('keeps the session (and refresh token) when only the access token has expired', () => {
    saveSession(buildResponse({ expiresIn: 0 }))

    // Access token is expired...
    expect(getValidAccessToken()).toBeNull()
    // ...but the session and refresh token survive so it can be refreshed.
    expect(hasSession()).toBe(true)
    expect(getRefreshToken()).toBe('refresh-token')
    expect(getStoredSession()).not.toBeNull()
  })

  it('clear() removes the stored session', () => {
    saveSession(buildResponse())
    clear()

    expect(hasSession()).toBe(false)
    expect(getStoredSession()).toBeNull()
    expect(getValidAccessToken()).toBeNull()
  })
})
