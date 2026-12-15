// Entrada del Worker: /api/* lo atiende el servidor propio; el resto, Astro.
import { handle } from '@astrojs/cloudflare/handler'
import { api, cron } from './server/api'

export default {
  async fetch (request, env, ctx) {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith('/api/')) return api(request, env, ctx)
    return handle(request, env, ctx)
  },
  async scheduled (controller, env, ctx) {
    ctx.waitUntil(cron(controller, env))
  }
} satisfies ExportedHandler<Env>
