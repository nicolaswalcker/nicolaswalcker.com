import { eq } from 'drizzle-orm'

import { posts } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Id é obrigatório' })
  }

  const db = useDb()
  const [post] = await db.select().from(posts).where(eq(posts.id, id)).limit(1)

  if (!post) {
    throw createError({ statusCode: 404, statusMessage: 'Post não encontrado' })
  }

  return post
})
