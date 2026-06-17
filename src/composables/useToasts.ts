import { readonly, ref } from 'vue'

export type ToastTone = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  tone: ToastTone
  message: string
}

const DEFAULT_DURATION = 4500

// Module-level state so any component can raise a toast and the single
// <ToastHost> mounted in App.vue renders them.
const toasts = ref<Toast[]>([])
let nextId = 0

function dismiss(id: number): void {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

function push(tone: ToastTone, message: string, duration = DEFAULT_DURATION): number {
  const id = ++nextId
  toasts.value = [...toasts.value, { id, tone, message }]
  if (duration > 0) {
    setTimeout(() => dismiss(id), duration)
  }
  return id
}

/**
 * Lightweight toast notifications shared across the app. State lives at module
 * scope; `ToastHost` (mounted once) renders the queue.
 */
export function useToasts() {
  return {
    toasts: readonly(toasts),
    dismiss,
    success: (message: string) => push('success', message),
    error: (message: string) => push('error', message),
    info: (message: string) => push('info', message),
  }
}
