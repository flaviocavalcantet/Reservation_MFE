import { httpClient } from './httpClient'
import type { CurrentUser } from '../types/auth'

/** GET /api/v1/auth/me */
export async function getMe(): Promise<CurrentUser> {
  const response = await httpClient.get<CurrentUser>('/api/v1/auth/me')
  return response.data
}
