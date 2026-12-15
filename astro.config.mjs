// @ts-check
import { defineConfig } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'

export default defineConfig({
  // Sin sesiones de Astro: evitan una KV y sus escrituras (KV Free: 1.000/día).
  session: false,
  // Imágenes optimizadas en build (sharp); sin Cloudflare Images en producción.
  adapter: cloudflare({ imageService: { build: 'compile', runtime: 'passthrough' } })
})
