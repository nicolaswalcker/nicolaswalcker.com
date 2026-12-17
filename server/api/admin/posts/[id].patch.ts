import { eq } from 'drizzle-orm'

import { posts } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Id é obrigatório' })
  }

  const body = await readBody<{ draft?: boolean }>(event)
  if (typeof body?.draft !== 'boolean') {
    throw createError({ statusCode: 400, statusMessage: 'Campo draft é obrigatório' })
  }

  const db = useDb()
  const [updated] = await db.update(posts).set({
    draft: body.draft,
    updatedAt: new Date().toISOString(),
  }).where(eq(posts.id, id)).returning({ id: posts.id, draft: posts.draft })

  if (!updated) {
    throw createError({ statusCode: 404, statusMessage: 'Post não encontrado' })
  }

  return updated
})
