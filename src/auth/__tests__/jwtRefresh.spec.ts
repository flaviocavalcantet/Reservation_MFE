import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest'

vi.mock('axios', () => ({
  default: { post: vi.fn() },
}))

import axios from 'axios'
import { refreshAccessToken } from '../jwtRefresh'
import { getStoredSession, getValidAccessToken, hasSession, saveSession } from '../jwtSession'
import type { LoginResponse } from '../../types/auth'

const post = axios.post as unknown as Mock

function seedExpiredSession(): void {
  saveSession({
    accessToken: 'old-access',
    refreshToken: 'old-refresh',
    expiresIn: 0, // access token already expired; refresh token still present
    userId: '550e8400-e29b-41d4-a716-446655440000',
    email: 'jwt@example.com',
    roles: ['User'],
  })
}

function refreshedResponse(): { data: LoginResponse } {
  return {
    data: {
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
      expiresIn: 900,
      userId: '550e8400-e29b-41d4-a716-446655440000',
      email: 'jwt@example.com',
      roles: ['User'],
    },
  }
}

describe('jwtRefresh', () => {
  beforeEach(() => {
    sessionStorage.clear()
    post.mockReset()
  })

  it('exchanges the refresh token and persists the rotated session', async () => {
    seedExpiredSession()
    post.mockResolvedValue(refreshedResponse())

    const token = await refreshAccessToken()

    expect(token).toBe('new-access')
    expect(post).toHaveBeenCalledOnce()
    expect(post.mock.calls[0]![1]).toEqual({ refreshToken: 'old-refresh' })
    expect(getValidAccessToken()).toBe('new-access')
    expect(getStoredSession()?.refreshToken).toBe('new-refresh')
  })

  it('clears the session and emits expiry when the refresh fails', async () => {
    seedExpiredSession()
    post.mockRejectedValue(new Error('401'))
    const dispatch = vi.spyOn(window, 'dispatchEvent')

    const token = await refreshAccessToken()

    expect(token).toBeNull()
    expect(hasSession()).toBe(false)
    expect(dispatch).toHaveBeenCalledOnce()
    expect((dispatch.mock.calls[0]![0] as Event).type).toBe('reservation-mfe:auth-expired')

    dispatch.mockRestore()
  })

  it('returns null without calling the API when there is no refresh token', async () => {
    const token = await refreshAccessToken()

    expect(token).toBeNull()
    expect(post).not.toHaveBeenCalled()
  })

  it('de-duplicates concurrent refreshes into a single request', async () => {
    seedExpiredSession()
    let resolvePost: (value: { data: LoginResponse }) => void = () => {}
    post.mockReturnValue(
      new Promise((resolve) => {
        resolvePost = resolve
      }),
    )

    const first = refreshAccessToken()
    const second = refreshAccessToken()
    resolvePost(refreshedResponse())
    const [a, b] = await Promise.all([first, second])

    expect(post).toHaveBeenCalledOnce()
    expect(a).toBe('new-access')
    expect(b).toBe('new-access')
  })
})
