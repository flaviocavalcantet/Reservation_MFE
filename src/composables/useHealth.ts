import { readonly, ref } from 'vue'
import { getLiveness } from '../api/health'

export type ApiStatus = 'checking' | 'online' | 'offline'

// Shared module-level state: the API status is polled once and surfaced
// wherever it's needed (currently the sidebar footer).
const status = ref<ApiStatus>('checking')
const lastCheckedAt = ref<Date | null>(null)
let timer: ReturnType<typeof setInterval> | null = null

async function ping(): Promise<void> {
  try {
    await getLiveness()
    status.value = 'online'
  } catch {
    status.value = 'offline'
  } finally {
    lastCheckedAt.value = new Date()
  }
}

/**
 * Polls the API liveness endpoint and exposes a reactive connectivity status.
 * `start` is idempotent so multiple consumers can call it safely.
 */
export function useHealth() {
  function start(intervalMs = 30000): void {
    if (timer) return
    void ping()
    timer = setInterval(() => void ping(), intervalMs)
  }

  function stop(): void {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  return {
    status: readonly(status),
    lastCheckedAt: readonly(lastCheckedAt),
    refresh: ping,
    start,
    stop,
  }
}
