import { getCollection } from 'astro:content'

export const prerender = true
export async function GET () {
  const entries = await getCollection('blog')
  return Response.json(entries.map(({ id, data }) => ({ id, title: data.title })))
}
