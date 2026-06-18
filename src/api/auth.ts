import { httpClient } from './httpClient'
import type {
  CurrentUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
} from '../types/auth'

/** GET /api/v1/auth/me */
export async function getMe(): Promise<CurrentUser> {
  const response = await httpClient.get<CurrentUser>('/api/v1/auth/me')
  return response.data
}

/** POST /api/v1/auth/login - username/password sign-in, returns a JWT. */
export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const response = await httpClient.post<LoginResponse>('/api/v1/auth/login', payload)
  return response.data
}

/** POST /api/v1/auth/register - account creation, returns a JWT (auto sign-in). */
export async function register(payload: RegisterRequest): Promise<LoginResponse> {
  const response = await httpClient.post<LoginResponse>('/api/v1/auth/register', payload)
  return response.data
}
