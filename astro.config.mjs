// @ts-check
import { defineConfig } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import sansolea from 'sansolea'

// Ensayo de la demo: el primer disparo por fecha falla y su reintento puede completar.
const ensayo = {
  name: 'prueba-fechas',
  hooks: {
    'astro:build:start' () {
      if (process.env.GITHUB_EVENT_NAME === 'repository_dispatch' && Date.now() >= Date.parse('2026-12-30T09:25:00+01:00') && Date.now() < Date.parse('2026-12-30T09:34:00+01:00')) {
        throw new Error('SOLEA_DEMO: fallo de compilación provocado para comprobar el reintento')
      }
    }
  }
}

export default defineConfig({
  // Canonical, sitemap y Open Graph parten de aquí.
  site: 'https://sansolea-demo.seacomoseo.workers.dev',
  integrations: [sansolea({
    // La fecha de una entrada, si es futura, la publica; «Retirar el» la quita.
    schedule: { collections: { blog: { publish: 'date', retire: 'retire_on', page: '/blog/{id}/', redirectField: 'retire_to' } } },
    seo: { sitemapExtra: ['/dinamica'], ignoreLinks: ['/dinamica'], llms: { sections: { blog: 'Blog' } } }
  }), ensayo],
  // Sin sesiones de Astro: evitan una KV y sus escrituras (KV Free: 1.000/día).
  session: false,
  // Imágenes optimizadas en build (sharp); sin Cloudflare Images en producción.
  adapter: cloudflare({ imageService: { build: 'compile', runtime: 'passthrough' } })
})
