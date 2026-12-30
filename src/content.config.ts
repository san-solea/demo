import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { scheduled } from 'sansolea/astro/schedule'

const blog = defineCollection({
  loader: scheduled(glob({ pattern: '*.md', base: './src/content/blog' })),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional()
  })
})

export const collections = { blog }
