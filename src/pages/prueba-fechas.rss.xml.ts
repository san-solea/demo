import { getCollection } from 'astro:content'

export const prerender = true
const xml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
export async function GET () {
  const posts = await getCollection('blog')
  const items = posts.map(({ id, data }) => `<item><title>${xml(data.title)}</title><link>https://sansolea-demo.seacomoseo.workers.dev/blog/${encodeURIComponent(id)}/</link></item>`)
  const head = '<title>Demo de Soleá</title><link>https://sansolea-demo.seacomoseo.workers.dev/blog/</link><description>Prueba de fechas</description>'
  return new Response(`<?xml version="1.0"?><rss version="2.0"><channel>${head}${items.join('')}</channel></rss>`, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } })
}
