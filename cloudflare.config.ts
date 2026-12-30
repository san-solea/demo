import { bindings, defineConfig, triggers } from 'cf/config'
import * as entrypoint from './src/worker.ts' with { type: 'cf-worker' }

export default defineConfig({
  accountId: 'bf9e7c435731b26a87df2eb5b10acf6c',
  worker: {
    name: 'sansolea-demo',
    compatibilityDate: '2026-12-08',
    compatibilityFlags: ['global_fetch_strictly_public'],
    entrypoint,
    triggers: [triggers.scheduled({ schedule: '*/5 * * * *' })],
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ id: 'faaece59-1a20-4a58-b92c-f8f80e84892d' }),
      FORMS_DB: bindings.d1({ id: 'faaece59-1a20-4a58-b92c-f8f80e84892d' }),
      FORMS_FILES: bindings.kv({ id: 'a22a7eeca04e4522b676fbd02f429e68' }),
      MAIL_SEND: bindings.sendEmail(),
      MAIL_CLOUDFLARE: bindings.text('demo@seacomoseo.com'),
      FORMS_GRANT_KEY: bindings.secret(),
      // Pedir a GitHub la publicación por fecha y guardar por quien entra en /admin/ sin GitHub.
      CMS_TOKEN_URL: bindings.text('https://acceso.seacomoseo.workers.dev/token'),
      CMS_TOKEN_KEY: bindings.secret(),
      ACCESS_GOOGLE_CLIENT_ID: bindings.secret(),
      ACCESS_GOOGLE_REDIRECT: bindings.text('https://acceso.seacomoseo.com/api/access/google/relay')
    },
    observability: { enabled: true }
  }
})
