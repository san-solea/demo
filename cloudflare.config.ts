import { bindings, defineConfig, triggers } from 'cf/config'
import * as entrypoint from './src/worker.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'sansolea-demo',
    compatibilityDate: '2026-12-08',
    compatibilityFlags: ['global_fetch_strictly_public'],
    entrypoint,
    triggers: [triggers.scheduled({ schedule: '*/30 * * * *' })],
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ id: 'faaece59-1a20-4a58-b92c-f8f80e84892d' })
    },
    observability: { enabled: true }
  }
})
