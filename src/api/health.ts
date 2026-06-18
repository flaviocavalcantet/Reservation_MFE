import axios from 'axios'
import type { HealthResponse } from '../types/health'

// The health endpoints are anonymous, so they use a bare axios call rather than
// the authenticated `httpClient` - no need to involve the Auth0 token flow.
const baseURL = import.meta.env.VITE_API_BASE_URL

/** GET /health/live - liveness probe used for the API status indicator. */
export async function getLiveness(): Promise<HealthResponse> {
  const response = await axios.get<HealthResponse>(`${baseURL}/health/live`, {
    timeout: 5000,
  })
  return response.data
}
