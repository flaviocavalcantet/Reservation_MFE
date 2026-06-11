import { describe, expect, it } from 'vitest'
import { uuidV5 } from '../uuid'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

describe('uuidV5', () => {
  it('produces a well-formed version 5 UUID', async () => {
    const id = await uuidV5('auth0|abc123')

    expect(id).toMatch(UUID_PATTERN)
  })

  it('is deterministic for the same input', async () => {
    const a = await uuidV5('auth0|abc123')
    const b = await uuidV5('auth0|abc123')

    expect(a).toBe(b)
  })

  it('produces different ids for different inputs', async () => {
    const a = await uuidV5('auth0|abc123')
    const b = await uuidV5('auth0|def456')

    expect(a).not.toBe(b)
  })
})
