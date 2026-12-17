import { and, eq, ne } from 'drizzle-orm'
import { slugify } from '#shared/slugify'

import { posts } from '../../../database/schema'
import { calcMinRead } from '../../../utils/min-read'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Id é obrigatório' })
  }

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

  const slug = slugify(body.slug?.trim() || title)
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

  const [current] = await db.select({ id: posts.id }).from(posts).where(eq(posts.id, id)).limit(1)
  if (!current) {
    throw createError({ statusCode: 404, statusMessage: 'Post não encontrado' })
  }

  const [conflict] = await db.select({ id: posts.id })
    .from(posts)
    .where(and(eq(posts.slug, slug), ne(posts.id, id)))
    .limit(1)
  if (conflict) {
    throw createError({ statusCode: 409, statusMessage: 'Já existe um post com esse slug' })
  }

  const [updated] = await db.update(posts).set({
    slug,
    title,
    description,
    content,
    date: date ?? undefined,
    draft: body.draft ?? true,
    author: body.author?.trim() || null,
    minRead: calcMinRead(content),
    updatedAt: new Date().toISOString(),
  }).where(eq(posts.id, id)).returning({ id: posts.id, slug: posts.slug })

  return updated
})
