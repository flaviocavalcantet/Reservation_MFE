import axios from 'axios'
import { getAuth0Client } from '../auth/auth0-client'

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use(async (config) => {
  const client = await getAuth0Client()

  if (await client.isAuthenticated()) {
    const token = await client.getTokenSilently()
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})
