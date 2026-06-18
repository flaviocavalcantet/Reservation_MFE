/** Response shape of GET /api/v1/auth/me */
export interface CurrentUser {
  userId: string
  email: string | null
  roles: string[]
  issuer: string
}

/** Request body for POST /api/v1/auth/login */
export interface LoginRequest {
  email: string
  password: string
}

/** Request body for POST /api/v1/auth/register */
export interface RegisterRequest {
  fullName: string
  email: string
  password: string
}

/** Successful response of POST /api/v1/auth/login, /register and /refresh */
export interface LoginResponse {
  accessToken: string
  /** Long-lived token exchanged at POST /api/v1/auth/refresh for a new access token. */
  refreshToken: string
  expiresIn: number
  userId: string
  email: string
  roles: string[]
}
