/** Response shape of GET /health/live */
export interface HealthResponse {
  status: string
  timestamp: string
  uptime: number
}
