// Entrada del Worker: formularios y correo los atiende sansolea; /api/ping y el cron, la demo.
import forms from 'virtual:sansolea/forms'
import { createSiteWorker } from 'sansolea/astro/worker'
import { api, cron } from './server/api'

const site = createSiteWorker({ forms })

export default {
  async fetch (request, env, ctx) {
    if (new URL(request.url).pathname.startsWith('/api/ping')) return api(request, env, ctx)
    return site.fetch(request, env, ctx)
  },
  async scheduled (controller, env, ctx) {
    ctx.waitUntil(cron(controller, env))
    await site.scheduled(controller, env, ctx)
  }
} satisfies ExportedHandler<Env>
