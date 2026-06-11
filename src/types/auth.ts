/** Response shape of GET /api/v1/auth/me */
export interface CurrentUser {
  userId: string
  email: string | null
  roles: string[]
  issuer: string
}
