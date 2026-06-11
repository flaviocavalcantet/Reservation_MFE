// Fixed namespace UUID for this app's deterministic UUID v5 derivations.
const NAMESPACE = '6e2e6f6e-26e9-4f1a-9f76-3c9f7e7b9e3c'

/**
 * Deterministically derives a UUID v5 from `name` (RFC 4122), using the
 * Web Crypto SubtleCrypto SHA-1 implementation. The same `name` always
 * produces the same UUID.
 */
export async function uuidV5(name: string, namespace: string = NAMESPACE): Promise<string> {
  const namespaceBytes = parseUuid(namespace)
  const nameBytes = new TextEncoder().encode(name)

  const data = new Uint8Array(namespaceBytes.length + nameBytes.length)
  data.set(namespaceBytes)
  data.set(nameBytes, namespaceBytes.length)

  const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', data))

  hash[6] = (hash[6]! & 0x0f) | 0x50 // version 5
  hash[8] = (hash[8]! & 0x3f) | 0x80 // variant 10

  return formatUuid(hash.slice(0, 16))
}

function parseUuid(uuid: string): Uint8Array {
  const hex = uuid.replace(/-/g, '')
  const bytes = new Uint8Array(16)
  for (let i = 0; i < 16; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

function formatUuid(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
