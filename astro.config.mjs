// @ts-check
import { defineConfig } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import sansolea from 'sansolea'

export default defineConfig({
  // Canonical, sitemap y Open Graph parten de aquí.
  site: 'https://sansolea-demo.seacomoseo.workers.dev',
  integrations: [sansolea({
    csp: true,
    googleAdsDomains: ['google.es'],
    // La fecha de una entrada, si es futura, la publica; «Retirar el» la quita.
    schedule: { collections: { blog: { publish: 'date', retire: 'retire_on', page: '/blog/{id}/', redirectField: 'retire_to' } } },
    seo: { sitemapExtra: ['/dinamica'], ignoreLinks: ['/dinamica'], llms: { sections: { blog: 'Blog' } } }
  })],
  // Sin sesiones de Astro: evitan una KV y sus escrituras (KV Free: 1.000/día).
  session: false,
  // Imágenes optimizadas en build (sharp); sin Cloudflare Images en producción.
  adapter: cloudflare({ imageService: { build: 'compile', runtime: 'passthrough' } })
})
