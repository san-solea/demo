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
      DB: bindings.d1({ id: 'faaece59-1a20-4a58-b92c-f8f80e84892d' }),
      FORMS_DB: bindings.d1({ id: 'faaece59-1a20-4a58-b92c-f8f80e84892d' }),
      FORMS_FILES: bindings.kv({ id: 'a22a7eeca04e4522b676fbd02f429e68' }),
      MAIL_SEND: bindings.sendEmail(),
      MAIL_CLOUDFLARE: bindings.text('demo@seacomoseo.com'),
      FORMS_GRANT_KEY: bindings.secret()
    },
    observability: { enabled: true }
  }
})
