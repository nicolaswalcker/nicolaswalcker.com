import { and, count, eq } from 'drizzle-orm'

import { postLikes } from '../../../database/schema'
import { findVisiblePost, parseVisitorId } from '../../../utils/posts'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Slug é obrigatório' })
  }

  const post = await findVisiblePost(event, slug)

  const visitorId = getQuery(event).visitorId
  const likedVisitorId = visitorId === undefined
    ? null
    : parseVisitorId(visitorId)

  const db = useDb()

  const [{ value: total } = { value: 0 }] = await db.select({
    value: count(),
  })
    .from(postLikes)
    .where(eq(postLikes.postId, post.id))

  let liked = false
  if (likedVisitorId) {
    const [existing] = await db.select({ id: postLikes.id })
      .from(postLikes)
      .where(and(eq(postLikes.postId, post.id), eq(postLikes.visitorId, likedVisitorId)))
      .limit(1)
    liked = Boolean(existing)
  }

  return { liked, count: total }
})
