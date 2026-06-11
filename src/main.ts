import { bootstrap, mount } from './single-spa'

/**
 * Standalone entry point used by `pnpm dev` / `pnpm build` so this
 * micro-frontend can run on its own, outside of a single-spa root config.
 * It exercises the exact same bootstrap/mount lifecycles a root config
 * would call.
 */
const domElement = document.getElementById('app') ?? undefined

void bootstrap({}).then(() => mount({ name: 'reservation-mfe', domElement }))
