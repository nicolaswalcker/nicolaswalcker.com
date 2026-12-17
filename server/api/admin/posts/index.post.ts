import { randomUUID } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { slugify } from '#shared/slugify'

import { posts } from '../../../database/schema'
import { calcMinRead } from '../../../utils/min-read'

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    title?: string
    slug?: string
    description?: string
    content?: string
    date?: string
    draft?: boolean
    author?: string | null
  }>(event)

  const title = body.title?.trim()
  const description = body.description?.trim()
  const content = body.content

  if (!title || !description || !content) {
    throw createError({ statusCode: 400, statusMessage: 'Título, descrição e conteúdo são obrigatórios' })
  }

  const slug = body.slug?.trim()
    ? slugify(body.slug)
    : slugify(title)
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Slug inválido' })
  }

  let date = body.date
  if (date) {
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) {
      throw createError({ statusCode: 400, statusMessage: 'Data inválida' })
    }
    date = parsed.toISOString()
  }

  const db = useDb()

  const [existing] = await db.select({ id: posts.id }).from(posts).where(eq(posts.slug, slug)).limit(1)
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: 'Já existe um post com esse slug' })
  }

  const now = new Date().toISOString()

  const [created] = await db.insert(posts).values({
    id: randomUUID(),
    slug,
    title,
    description,
    content,
    date: date ?? now,
    draft: body.draft ?? true,
    author: body.author?.trim() || null,
    minRead: calcMinRead(content),
    createdAt: now,
    updatedAt: now,
  }).returning({ id: posts.id, slug: posts.slug })

  return created
})
