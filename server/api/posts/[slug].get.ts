import { eq } from 'drizzle-orm'

import { posts } from '../../database/schema'
import { renderMarkdown } from '../../utils/markdown'
import { isAdmin } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Slug é obrigatório' })
  }

  const db = useDb()
  const [post] = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1)

  if (!post || (post.draft && !isAdmin(event))) {
    throw createError({ statusCode: 404, statusMessage: 'Post não encontrado' })
  }

  return {
    ...post,
    html: renderMarkdown(post.content),
  }
})
