import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useToasts } from '../useToasts'

describe('useToasts', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // Reset the shared queue between tests.
    const { toasts, dismiss } = useToasts()
    toasts.value.forEach((t) => dismiss(t.id))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('queues a toast with its tone and message', () => {
    const { toasts, success } = useToasts()
    success('Saved!')

    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0]).toMatchObject({ tone: 'success', message: 'Saved!' })
  })

  it('auto-dismisses a toast after the timeout', () => {
    const { toasts, error } = useToasts()
    error('Something failed')
    expect(toasts.value).toHaveLength(1)

    vi.advanceTimersByTime(5000)
    expect(toasts.value).toHaveLength(0)
  })

  it('dismisses a specific toast by id', () => {
    const { toasts, info, dismiss } = useToasts()
    info('First')
    info('Second')
    const firstId = toasts.value[0]!.id

    dismiss(firstId)

    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0]!.message).toBe('Second')
  })
})
