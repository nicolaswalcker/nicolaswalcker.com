import { eq } from 'drizzle-orm'

import { posts } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Id é obrigatório' })
  }

  const db = useDb()
  const deleted = await db.delete(posts).where(eq(posts.id, id)).returning({ id: posts.id })

  if (!deleted.length) {
    throw createError({ statusCode: 404, statusMessage: 'Post não encontrado' })
  }

  return { ok: true }
})
