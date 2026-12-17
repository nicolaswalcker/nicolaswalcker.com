import { randomUUID } from 'node:crypto'
import { and, count, eq } from 'drizzle-orm'

import { postLikes } from '../../../database/schema'
import { findVisiblePost, parseVisitorId } from '../../../utils/posts'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Slug é obrigatório' })
  }

  const post = await findVisiblePost(event, slug)

  const body = await readBody<{ visitorId?: unknown }>(event).catch(() => undefined)
  const visitorId = parseVisitorId(body?.visitorId)

  const db = useDb()

  const [existing] = await db.select({ id: postLikes.id })
    .from(postLikes)
    .where(and(eq(postLikes.postId, post.id), eq(postLikes.visitorId, visitorId)))
    .limit(1)

  let liked: boolean
  if (existing) {
    await db.delete(postLikes).where(eq(postLikes.id, existing.id))
    liked = false
  }
  else {
    try {
      await db.insert(postLikes).values({
        id: randomUUID(),
        postId: post.id,
        visitorId,
        createdAt: new Date().toISOString(),
      })
      liked = true
    }
    catch (error) {
      const message = error instanceof Error
        ? error.message
        : ''
      if (message.includes('post_likes_post_visitor_unique')) {
        liked = true
      }
      else {
        throw error
      }
    }
  }

  const [{ value: total } = { value: 0 }] = await db.select({
    value: count(),
  })
    .from(postLikes)
    .where(eq(postLikes.postId, post.id))

  return { liked, count: total }
})
